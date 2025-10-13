import { IsEmail, MinLength, MaxLength, IsNotEmpty } from 'class-validator';

import { MatchPassword } from '../../../common/decorators/match-password.decorator';

export class RegisterDto {
  @IsNotEmpty({ message: 'Login is required' })
  @MinLength(3, { message: 'Login must be at least 3 characters' })
  @MaxLength(50, { message: 'Login must be at most 50 characters' })
  login: string;

  @IsNotEmpty({ message: 'Email is required' })
  @IsEmail({}, { message: 'Email must be a valid email address' })
  @MaxLength(100, { message: 'Email must be at most 100 characters' })
  email: string;

  @IsNotEmpty({ message: 'Password is required' })
  @MinLength(6, { message: 'Password must be at least 6 characters' })
  @MaxLength(100, { message: 'Password must be at most 100 characters' })
  password: string;

  @IsNotEmpty({ message: 'Confirm password is required' })
  @MatchPassword({ message: 'Confirm password must match password' })
  confirmPassword: string;
}
