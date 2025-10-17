import { Exclude, Expose, Type } from 'class-transformer';
import { UserResponseDto } from 'src/user/dto/user-response.dto';
import { CardResponseDto } from '../card/card-response.dto';
import { AuctionResponseDto } from 'src/auction/dto/auction.response.dto';

@Exclude()
export class UserCardResponseDto {
  @Expose()
  id: number;

  @Expose()
  @Type(() => UserResponseDto)
  user?: UserResponseDto;

  @Expose()
  @Type(() => CardResponseDto)
  card?: CardResponseDto;

  @Expose()
  @Type(() => AuctionResponseDto)
  auction?: AuctionResponseDto;

  @Expose()
  obtained_at: Date;
}
