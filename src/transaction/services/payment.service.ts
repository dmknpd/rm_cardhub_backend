import { Injectable, NotFoundException } from '@nestjs/common';
import { EntityManager } from 'typeorm';

import { AbstractService } from 'src/common/services/abstract.service';
import {
  Payment,
  PaymentMethod,
  PaymentStatus,
} from 'src/database/entities/transactions/payment_method.entity';
import { PaymentRepository } from '../repositories/payments.repository';
import { StripeService } from '../stripe/services/stripe.service';
import { ConfigService } from '@nestjs/config';
import { TransactionService } from './transaction.service';
import { PaypalService } from '../paypal/services/paypal.service';
import {
  PaypalWebhookBody,
  PaypalWebhookHeaders,
} from '../paypal/types/paypal.types';

const CP_RATE = 10; // CP per 1 USD

@Injectable()
export class PaymentService extends AbstractService<
  Payment,
  PaymentRepository
> {
  constructor(
    paymentRepository: PaymentRepository,
    private readonly stripeService: StripeService,
    private readonly paypalService: PaypalService,
    private readonly transactionService: TransactionService,
    private readonly configService: ConfigService,
  ) {
    super(paymentRepository, 'Payment');
  }

  // --- STRIPE ---
  async createStripePayment(
    quantity: number,
    userId: number,
  ): Promise<Payment> {
    const session = await this.stripeService.createCheckoutSession(
      quantity,
      userId,
    );

    const total = session.amount_total;
    const url = session.url;

    if (!session || total === null || url === null) {
      //TODO: ADD CUSTOM EXCEPTION
      throw new Error(`Stripe error`);
    }

    const amount = total / 100; // amount in USD (Stripe returns cents)

    const payment = await this.repository.manager.transaction(
      async (manager: EntityManager) => {
        const transaction =
          await this.transactionService.createDepositTransactionWithManager(
            manager,
            quantity,
            userId,
          );

        const payment = await this.repository.createPaymentWithManager(
          manager,
          PaymentMethod.STRIPE,
          amount,
          session.id,
          url,
          transaction.id,
        );

        return payment;
      },
    );

    return payment;
  }

  async handleStripeWebhook(rawBody: Buffer, signature: string) {
    const webhookSecret = this.configService.getOrThrow<string>(
      'STRIPE_WEBHOOK_SECRET',
    );

    const event = this.stripeService.constructWebhookEvent(
      rawBody,
      signature,
      webhookSecret,
    );

    switch (event.type) {
      case 'checkout.session.completed':
        await this.handleCheckoutCompleted(event.data.object.id);
        break;

      case 'checkout.session.expired':
        await this.handleCheckoutFailed(event.data.object.id);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }
  }

  // --- PAYPAL ---
  async createPaypalPayment(quantity: number, userId: number) {
    const amount = quantity / CP_RATE; // amount in USD
    const order = await this.paypalService.createOrder(amount, userId);

    if (!order?.id) {
      throw new Error(`PayPal error: Unable to create order`);
    }

    const { id, links } = order;

    const approveLink = links?.find((link) => link.rel === 'approve');

    if (!approveLink?.href) {
      throw new Error(`PayPal approve link not found`);
    }

    const payment = await this.repository.manager.transaction(
      async (manager: EntityManager) => {
        const transaction =
          await this.transactionService.createDepositTransactionWithManager(
            manager,
            quantity,
            userId,
          );

        const payment = await this.repository.createPaymentWithManager(
          manager,
          PaymentMethod.PAYPAL,
          amount,
          id,
          approveLink.href,
          transaction.id,
        );

        return payment;
      },
    );

    return payment;
  }

  async handlePaypalWebhook(
    body: PaypalWebhookBody,
    headers: PaypalWebhookHeaders,
  ) {
    const webhookId =
      this.configService.getOrThrow<string>('PAYPAL_WEBHOOK_ID');

    const isValid = await this.paypalService.verifyWebhookSignature(
      webhookId,
      headers,
      body,
    );

    if (!isValid) {
      throw new Error('Invalid PayPal webhook signature');
    }

    const eventType = body.event_type;
    const resource = body.resource;
    const orderId = resource.id;

    if (eventType === 'CHECKOUT.ORDER.APPROVED') {
      await this.handlePaypalOrderApproved(orderId);
      return;
    }

    const reference = resource.supplementary_data?.related_ids?.order_id;

    if (reference) {
      switch (eventType) {
        case 'PAYMENT.CAPTURE.COMPLETED':
          await this.handleCheckoutCompleted(reference);
          break;

        case 'PAYMENT.CAPTURE.DENIED':
        case 'PAYMENT.CAPTURE.DECLINED':
          await this.handleCheckoutFailed(reference);
          break;

        default:
          console.log(`Unhandled PayPal event type: ${eventType}`);
      }
    }
  }

  private async handlePaypalOrderApproved(reference: string) {
    try {
      await this.paypalService.captureOrder(reference);

      console.log(`PayPal order ${reference} captured successfully`);
    } catch (error) {
      console.error(`Failed to capture PayPal order ${reference}:`, error);

      await this.updatePaymentStatusForWebhook(reference, PaymentStatus.FAILED);
    }
  }

  // --- PAYMENT STATUS UPDATE ---
  private async handleCheckoutCompleted(reference: string) {
    return this.updatePaymentStatusForWebhook(
      reference,
      PaymentStatus.COMPLETED,
    );
  }

  private async handleCheckoutFailed(reference: string) {
    return this.updatePaymentStatusForWebhook(reference, PaymentStatus.FAILED);
  }

  private async updatePaymentStatusForWebhook(
    reference: string,
    status: PaymentStatus,
  ) {
    const payment = await this.repository.updateStatusByReference(
      reference,
      status,
    );

    if (!payment) {
      throw new NotFoundException(
        `Payment with reference ${reference} not found`,
      );
    }

    console.log(
      `Payment ${payment.id} status updated to ${status} successfully`,
    );

    return payment;
  }

  public async getByReference(reference: string) {
    const payment = await this.repository.findByReference(reference);

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return payment;
  }

  public async getCompletedDepositsByUserId(userId: number): Promise<number> {
    const depositSum =
      await this.repository.findCompletedDepositsByUserId(userId);

    if (!depositSum) {
      throw new NotFoundException('Payments not found');
    }

    return Number(depositSum.total_deposit);
  }
}
