import { Exclude, Expose, Type } from 'class-transformer';

import {
  PaymentMethod,
  PaymentStatus,
} from 'src/database/entities/transactions/payment_method.entity';
import { TransactionResponseDto } from './transaction-response.dto';

@Exclude()
export class PaymentResponseDto {
  @Expose()
  id: number;

  @Expose()
  method: PaymentMethod;

  @Expose()
  amount: number;

  @Expose()
  reference: string;

  @Expose()
  status: PaymentStatus;

  @Expose()
  created_at: Date;

  @Expose()
  @Type(() => TransactionResponseDto)
  transaction?: TransactionResponseDto;
}
