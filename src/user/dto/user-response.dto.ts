import { Exclude, Expose } from 'class-transformer';
import { UserRole } from 'src/database/entities/users/user.entity';

@Exclude()
export class UserResponseDto {
  @Expose()
  id: number;

  @Expose()
  login: string;

  @Expose({ groups: [UserRole.ADMIN] })
  email: string;

  @Expose({ groups: [UserRole.ADMIN] })
  role: UserRole;

  @Expose()
  rating: number;

  @Expose()
  last_visit_date: Date;

  @Expose()
  created_at: Date;
}
