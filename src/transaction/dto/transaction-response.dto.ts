import { Exclude, Expose, Type } from 'class-transformer';

import { UserResponseDto } from 'src/user/dto/user-response.dto';
import { TransactionType } from 'src/database/entities/transactions/transaction.entity';
import { AuctionResponseDto } from 'src/auction/dto/auction-response.dto';

@Exclude()
export class TransactionResponseDto {
  @Expose()
  id: number;

  @Expose()
  cp: number;

  @Expose()
  price?: number;

  @Expose()
  type: TransactionType;

  @Expose()
  created_at: Date;

  @Expose()
  @Type(() => UserResponseDto)
  fromUser?: UserResponseDto;

  @Expose()
  @Type(() => UserResponseDto)
  toUser?: UserResponseDto;

  @Expose()
  @Type(() => AuctionResponseDto)
  auction?: AuctionResponseDto;
}
