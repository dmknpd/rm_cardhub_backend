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
}
