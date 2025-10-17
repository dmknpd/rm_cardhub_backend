import { Exclude, Expose, Type } from 'class-transformer';
import { UserCardDto } from 'src/card/dto/user-card/user-card.dto';
import { UserResponseDto } from 'src/user/dto/user-response.dto';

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
  duration_seconds: number;

  @Expose()
  extension_seconds: number;

  @Expose()
  active: boolean;

  @Expose()
  created_at: Date;

  @Expose()
  @Type(() => UserResponseDto)
  createdBy?: UserResponseDto;

  @Expose()
  @Type(() => UserCardDto)
  userCard?: UserCardDto;
}
