import { Exclude, Expose, Type } from 'class-transformer';
import { UserResponseDto } from 'src/user/dto/user-response.dto';

@Exclude()
export class BidResponseDto {
  @Expose()
  id: number;

  @Expose()
  amount: number;

  @Expose()
  created_at: Date;

  @Expose()
  @Type(() => UserResponseDto)
  user?: UserResponseDto;
}
