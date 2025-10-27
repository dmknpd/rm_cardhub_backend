import { Injectable } from '@nestjs/common';

import { ConfigService } from '@nestjs/config';
import {
  CheckoutPaymentIntent,
  Client,
  Environment,
  LogLevel,
  Order,
  OrdersController,
} from '@paypal/paypal-server-sdk';
import {
  PaypalAccessTokenResponse,
  PaypalVerifyResponse,
  PaypalWebhookBody,
  PaypalWebhookHeaders,
} from '../types/paypal.types';

@Injectable()
export class PaypalService {
  private client: Client;
  private ordersController: OrdersController;

  constructor(private readonly configService: ConfigService) {
    const clientId = this.configService.getOrThrow<string>('PAYPAL_CLIENT_ID');
    const clientSecret =
      this.configService.getOrThrow<string>('PAYPAL_SECRET_KEY');

    this.client = new Client({
      clientCredentialsAuthCredentials: {
        oAuthClientId: clientId,
        oAuthClientSecret: clientSecret,
      },
      timeout: 0,
      environment: Environment.Sandbox,
      logging: {
        logLevel: LogLevel.Info,
        logRequest: {
          logBody: true,
        },
        logResponse: {
          logHeaders: true,
        },
      },
    });

    this.ordersController = new OrdersController(this.client);
  }

  public async createOrder(amount: number, userId: number): Promise<Order> {
    //TODO: move it
    const FRONTEND_URL = this.configService.getOrThrow<string>('FRONTEND_URL');
    const successUrl = `${FRONTEND_URL}/payment/success`;
    const cancelUrl = `${FRONTEND_URL}/payment/cancel`;

    const collect = {
      body: {
        intent: CheckoutPaymentIntent.Capture,
        purchaseUnits: [
          {
            amount: {
              currencyCode: 'USD',
              value: amount.toFixed(2),
            },
            customId: userId.toString(),
          },
        ],
        applicationContext: {
          returnUrl: successUrl,
          cancelUrl: cancelUrl,
        },
      },
      prefer: 'return=minimal',
    };

    try {
      const { result } = await this.ordersController.createOrder(collect);

      return result;
    } catch (error) {
      //TODO: ADD CUSTOM EXCEPTION
      throw new Error(`Paypal error: ${error}`);
    }
  }

  public async captureOrder(orderId: string) {
    const collect = {
      id: orderId,
      prefer: 'return=minimal',
    };

    try {
      const order = await this.ordersController.captureOrder(collect);

      return order;
    } catch (error) {
      //TODO: ADD CUSTOM EXCEPTION
      throw new Error(`Paypal error: ${error}`);
    }
  }

  public async getOrder(orderId: string) {
    const collect = {
      id: orderId,
    };

    try {
      const { body } = await this.ordersController.getOrder(collect);

      return body;
    } catch (error) {
      //TODO: ADD CUSTOM EXCEPTION
      throw new Error(`Paypal error: ${error}`);
    }
  }

  async verifyWebhookSignature(
    webhookId: string,
    headers: PaypalWebhookHeaders,
    body: PaypalWebhookBody,
  ): Promise<boolean> {
    try {
      const authAlgo = headers['paypal-auth-algo'];
      const certUrl = headers['paypal-cert-url'];
      const transmissionId = headers['paypal-transmission-id'];
      const transmissionSig = headers['paypal-transmission-sig'];
      const transmissionTime = headers['paypal-transmission-time'];

      if (
        !authAlgo ||
        !certUrl ||
        !transmissionId ||
        !transmissionSig ||
        !transmissionTime
      ) {
        console.error('Missing required PayPal webhook headers');
        return false;
      }

      const verifyRequest = {
        auth_algo: authAlgo,
        cert_url: certUrl,
        transmission_id: transmissionId,
        transmission_sig: transmissionSig,
        transmission_time: transmissionTime,
        webhook_id: webhookId,
        webhook_event: body,
      };

      const response = await fetch(
        `https://api-m.sandbox.paypal.com/v1/notifications/verify-webhook-signature`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${await this.getAccessToken()}`,
          },
          body: JSON.stringify(verifyRequest),
        },
      );

      const result = (await response.json()) as PaypalVerifyResponse;

      return result.verification_status === 'SUCCESS';
    } catch (error) {
      console.error('PayPal webhook verification failed:', error);
      return false;
    }
  }

  private async getAccessToken(): Promise<string> {
    const clientId = this.configService.getOrThrow<string>('PAYPAL_CLIENT_ID');
    const clientSecret =
      this.configService.getOrThrow<string>('PAYPAL_SECRET_KEY');

    const auth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

    const response = await fetch(
      `https://api-m.sandbox.paypal.com/v1/oauth2/token`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Authorization: `Basic ${auth}`,
        },
        body: 'grant_type=client_credentials',
      },
    );

    const data = (await response.json()) as PaypalAccessTokenResponse;
    return data.access_token;
  }
}
