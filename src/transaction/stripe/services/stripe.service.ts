import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { StripeException } from 'src/common/exceptions/payment.exception';
import Stripe from 'stripe';

@Injectable()
export class StripeService {
  constructor(
    private readonly stripe: Stripe,
    private readonly configService: ConfigService,
  ) {}

  public async createCheckoutSession(
    quantity: number,
    userId: number,
  ): Promise<Stripe.Checkout.Session> {
    const FRONTEND_URL = this.configService.getOrThrow<string>('FRONTEND_URL');

    const successUrl = `${FRONTEND_URL}/payment/success`;
    const cancelUrl = `${FRONTEND_URL}/payment/cancel`;

    try {
      const session = await this.stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price: 'price_1SLfiX1HbomKl9cm0wCQ0ynI',
            quantity: quantity,
          },
        ],
        mode: 'payment',
        success_url: `${successUrl}?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${cancelUrl}?session_id={CHECKOUT_SESSION_ID}`,
        metadata: {
          userId: userId,
          timestamp: new Date().toISOString(),
        },
      });
      return session;
    } catch (error) {
      throw new StripeException(error);
    }
  }

  public constructWebhookEvent(
    payload: Buffer,
    signature: string,
    webhookSecret: string,
  ): Stripe.Event {
    try {
      return this.stripe.webhooks.constructEvent(
        payload,
        signature,
        webhookSecret,
      );
    } catch (error) {
      throw new StripeException(
        `Webhook signature verification failed: ${error}`,
      );
    }
  }
}
