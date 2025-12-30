import { Exclude, Expose, Type } from 'class-transformer';
import { UserCardResponseDto } from 'src/card/dto/user-card/user-card-response.dto';
import { UserResponseDto } from 'src/user/dto/user-response.dto';
import { BidResponseDto } from './bid-response.dto';

@Exclude()
export class AuctionResponseDto {
  @Expose()
  id: number;

  @Expose()
  start_price: number;

  @Expose()
  min_bid_step: number;

  @Expose()
  max_bid: number;

  @Expose()
  min_duration_seconds: number;

  @Expose()
  extension_seconds: number;

  @Expose()
  active: boolean;

  @Expose()
  canceled: boolean;

  @Expose()
  end_time: Date;

  @Expose()
  created_at: Date;

  @Expose()
  @Type(() => UserResponseDto)
  createdBy?: UserResponseDto;

  @Expose()
  @Type(() => UserCardResponseDto)
  userCard?: UserCardResponseDto;

  @Expose()
  @Type(() => BidResponseDto)
  bids?: BidResponseDto;
}
