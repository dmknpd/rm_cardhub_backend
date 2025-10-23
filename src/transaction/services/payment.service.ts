import { Injectable } from '@nestjs/common';

import { AbstractService } from 'src/common/services/abstract.service';
import {
  Payment,
  PaymentMethod,
} from 'src/database/entities/transactions/payment_method.entity';
import { PaymentRepository } from '../repositories/payments.repository';
import { StripeService } from '../stripe/services/stripe.service';

@Injectable()
export class PaymentService extends AbstractService<
  Payment,
  PaymentRepository
> {
  constructor(
    paymentRepository: PaymentRepository,
    private readonly stripeService: StripeService,
  ) {
    super(paymentRepository, 'Payment');
  }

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

    console.log(session);

    const amount = total / 100;

    const payment = await this.repository.createPayment(
      PaymentMethod.STRIPE,
      amount,
      session.id,
      url,
    );

    return payment;
  }

  async createPaypalPayment(amount: number, userId: number): Promise<Payment> {
    //TODO: add paypal

    const payment = await this.create({
      method: PaymentMethod.PAYPAL,
      amount,
      // reference:
    });

    return payment;
  }
}
