import { Injectable } from '@nestjs/common';
import Stripe from 'stripe';

@Injectable()
export class StripeService {
  constructor(private readonly stripe: Stripe) {}

  public async createCheckoutSession(
    quantity: number,
    userId: number,
    successUrl: string,
    cancelUrl: string,
  ): Promise<Stripe.Checkout.Session> {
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
      //TODO: ADD CUSTOM EXCEPTION
      throw new Error(`Stripe error: ${error}`);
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
      throw new Error(`Webhook signature verification failed: ${error}`);
    }
  }
}
