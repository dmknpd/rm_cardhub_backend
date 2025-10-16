import { Exclude, Expose, Type } from 'class-transformer';
import { UserRole } from 'src/database/entities/users/user.entity';
import { UserResponseDto } from 'src/user/dto/user-response.dto';
import { CardResponseDto } from '../../card/dto/card-response.dto';

@Exclude()
export class UserCardResponseDto {
  @Expose()
  id: number;

  @Expose({ groups: [UserRole.ADMIN] })
  @Type(() => UserResponseDto)
  user: UserResponseDto;

  @Expose({ groups: [UserRole.ADMIN] })
  @Type(() => CardResponseDto)
  card: CardResponseDto;

  @Expose()
  obtained_at: Date;
}
