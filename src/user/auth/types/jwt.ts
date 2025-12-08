import { UserRole } from 'src/database/entities/users/user.entity';

export interface JwtPayload {
  sub: number;
  login: string;
  role: UserRole;
}

export interface DecodedTokenData {
  userId: number;
  role: UserRole;
}

export interface JwtTokenPair {
  accessToken: string;
  refreshToken: string;
  refreshExpiresIn: number;
}

export interface RefreshTokenData {
  token: string;
  expiresIn: number;
}

export interface AccessTokenData {
  accessToken: string;
}
