export interface JwtPayload {
  sub: number;
  role: string;
}

export interface JwtTokenPair {
  accessToken: string;
  refreshToken: string;
}
