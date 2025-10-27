import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Transaction } from 'src/database/entities/transactions/transaction.entity';
import { Payment } from 'src/database/entities/transactions/payment_method.entity';
import { TransactionController } from './controllers/transaction.controller';
import { TransactionService } from './services/transaction.service';
import { TransactionRepository } from './repositories/transaction.repository';
import { PaymentController } from './controllers/payment.controller';
import { PaymentService } from './services/payment.service';
import { PaymentRepository } from './repositories/payments.repository';
import { StripeModule } from './stripe/stripe.module';
import { PaypalModule } from './paypal/paypal.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Transaction, Payment]),
    StripeModule,
    PaypalModule,
  ],
  controllers: [TransactionController, PaymentController],
  providers: [
    TransactionService,
    TransactionRepository,
    PaymentService,
    PaymentRepository,
  ],
  exports: [TransactionService, PaymentService],
})
export class TransactionModule {}
