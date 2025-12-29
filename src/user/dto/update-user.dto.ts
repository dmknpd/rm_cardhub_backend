import {
  IsEmail,
  IsOptional,
  MinLength,
  MaxLength,
  IsEnum,
  IsNotEmpty,
  Min,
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
}

export class UpdateUserPasswordDto {
  @IsOptional()
  oldPassword?: string;

  @MinLength(6, { message: 'Password must be at least 6 characters' })
  @MaxLength(100, { message: 'Password must be at most 100 characters' })
  password: string;

  @MatchPassword({ message: 'Confirm password must match password' })
  confirmPassword: string;
}

export class UpdateUserRoleDto {
  @IsNotEmpty({ message: 'Role is required' })
  @IsEnum(UserRole, { message: 'Invalid role' })
  role: UserRole;
}

export class UpdateUserRatingDto {
  @IsNotEmpty({ message: 'Rating is required' })
  @Min(0, { message: 'Rating must be at least 0' })
  rating: number;
}
