import { Type } from 'class-transformer';
import {
  IsEmail,
  IsOptional,
  MinLength,
  MaxLength,
  IsEnum,
  IsInt,
} from 'class-validator';
import { MatchPassword } from 'src/common/decorators/match-password.decorator';
import { UserRole } from 'src/database/entities/users/user.entity';

export class UpdateUserDto {
  @IsOptional()
  @MinLength(3, { message: 'Login must be at least 3 characters' })
  @MaxLength(50, { message: 'Login must be at most 50 characters' })
  login?: string;

  @IsOptional()
  @IsEmail({}, { message: 'Email must be a valid email address' })
  @MaxLength(100, { message: 'Email must be at most 100 characters' })
  email?: string;

  @IsOptional()
  @MinLength(6, { message: 'Password must be at least 6 characters' })
  @MaxLength(100, { message: 'Password must be at most 100 characters' })
  password?: string;

  @MatchPassword({ message: 'Confirm password must match password' })
  confirmPassword: string;
}

export class UpdateUserRoleDto {
  @IsEnum(UserRole, { message: 'Invalid role' })
  role: UserRole;
}

export class UpdateUserRatingDto {
  @Type(() => Number)
  @IsInt({ message: 'Rating must be an integer' })
  rating: number;
}
