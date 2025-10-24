import { Injectable, NotFoundException } from '@nestjs/common';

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
import Stripe from 'stripe';
import { EntityManager } from 'typeorm';

@Injectable()
export class PaymentService extends AbstractService<
  Payment,
  PaymentRepository
> {
  constructor(
    paymentRepository: PaymentRepository,
    private readonly stripeService: StripeService,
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
    const successUrl = 'http://localhost:3000/payment/success';
    const cancelUrl = 'http://localhost:3000/payment/cancel';

    const session = await this.stripeService.createCheckoutSession(
      quantity,
      userId,
      successUrl,
      cancelUrl,
    );

    const total = session.amount_total;
    const url = session.url;

    if (!session || total === null || url === null) {
      //TODO: ADD CUSTOM EXCEPTION
      throw new Error(`Stripe error`);
    }

    const amount = total / 100;

    const payment = await this.repository.manager.transaction(
      async (manager: EntityManager) => {
        const transaction =
          await this.transactionService.createDepositTransactionWithManager(
            manager,
            total,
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
        await this.handleCheckoutCompleted(event.data.object);
        break;

      case 'checkout.session.expired':
        await this.handleCheckoutExpired(event.data.object);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }
  }

  private async handleCheckoutCompleted(session: Stripe.Checkout.Session) {
    return this.updatePaymentStatusForWebhook(
      session.id,
      PaymentStatus.COMPLETED,
    );
  }

  private async handleCheckoutExpired(session: Stripe.Checkout.Session) {
    return this.updatePaymentStatusForWebhook(session.id, PaymentStatus.FAILED);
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

  // --- PAYPAL ---
  async createPaypalPayment(amount: number, userId: number): Promise<Payment> {
    //TODO: add paypal

    const payment = await this.create({
      method: PaymentMethod.PAYPAL,
      amount,
      // reference:
    });

    return payment;
  }

  public async getByReference(reference: string) {
    const payment = await this.repository.findByReference(reference);

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return payment;
  }
}
