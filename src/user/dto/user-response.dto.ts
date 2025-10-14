import { Exclude, Expose } from 'class-transformer';
import { UserRole } from 'src/database/entities/users/user.entity';

@Exclude()
export class UserResponseDto {
  @Expose()
  id: number;

  @Expose()
  login: string;

  @Expose({ groups: ['admin'] })
  email: string;

  @Expose({ groups: ['admin'] })
  role: UserRole;

  @Expose()
  rating: number;

  @Expose()
  last_visit_date: Date;

  @Expose()
  created_at: Date;
}
