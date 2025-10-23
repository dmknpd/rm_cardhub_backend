import { Module } from '@nestjs/common';
import Stripe from 'stripe';
import { ConfigService } from '@nestjs/config';
import { StripeService } from './services/stripe.service';

@Module({
  providers: [
    {
      provide: Stripe,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        return new Stripe(
          configService.getOrThrow<string>('STRIPE_SECRET_KEY'),
          {},
        );
      },
    },
    StripeService,
  ],
  exports: [StripeService],
})
export class StripeModule {}
