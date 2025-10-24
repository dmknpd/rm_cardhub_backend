import { Exclude, Expose, Type } from 'class-transformer';

import {
  PaymentMethod,
  PaymentStatus,
} from 'src/database/entities/transactions/payment_method.entity';
import { TransactionResponseDto } from './transaction-response.dto';
import { UserRole } from 'src/database/entities/users/user.entity';

@Exclude()
export class PaymentResponseDto {
  @Expose()
  id: number;

  @Expose()
  method: PaymentMethod;

  @Expose()
  amount: number;

  @Expose({ groups: [UserRole.ADMIN] })
  reference: string;

  @Expose()
  status: PaymentStatus;

  @Expose()
  checkoutUrl: string;

  @Expose()
  created_at: Date;

  @Expose()
  @Type(() => TransactionResponseDto)
  transaction?: TransactionResponseDto;
}
