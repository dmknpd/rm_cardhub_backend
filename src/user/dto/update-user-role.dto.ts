import { IsEnum } from 'class-validator';
import { UserRole } from 'src/database/entities/users/user.entity';

export class UpdateUserRoleDto {
  @IsEnum(UserRole, { message: 'Invalid role' })
  role: UserRole;
}
