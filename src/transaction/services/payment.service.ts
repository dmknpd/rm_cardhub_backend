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

  async createStripePayment(amount: number, userId: number): Promise<Payment> {
    //TODO: add stripe

    const payment = await this.create({
      method: PaymentMethod.STRIPE,
      amount,
      // reference:
    });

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
