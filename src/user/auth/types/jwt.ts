export interface JwtPayload {
  sub: number;
  role: string;
}

export interface DecodedTokenData {
  userId: number;
  role: string;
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
