import { Exclude, Expose, Type } from 'class-transformer';
import { UserResponseDto } from 'src/user/dto/user-response.dto';
import { CardResponseDto } from '../../card/dto/card-response.dto';

@Exclude()
export class UserCardResponseDto {
  @Expose()
  id: number;

  @Expose()
  @Type(() => UserResponseDto)
  user: UserResponseDto;

  @Expose()
  @Type(() => CardResponseDto)
  card: CardResponseDto;

  @Expose()
  obtained_at: Date;
}
