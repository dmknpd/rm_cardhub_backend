import { Injectable, UnauthorizedException } from '@nestjs/common';

import { UserService } from 'src/user/services/user.service';
import { TokenService } from './token.service';
import { JwtTokenPair } from '../types/jwt';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private tokenService: TokenService,
  ) {}

  public async register(
    login: string,
    email: string,
    password: string,
    device?: string,
    ip?: string,
  ): Promise<JwtTokenPair> {
    const user = await this.userService.createUser(login, email, password);

    const tokens = await this.tokenService.generateTokenPair(user, device, ip);
    return tokens;
  }

  public async login(
    email: string,
    password: string,
    device?: string,
    ip?: string,
  ): Promise<JwtTokenPair> {
    const user = await this.userService.getByEmail(email);

    const isUserValid =
      user && (await this.userService.comparePassword(password, user.password));

    if (!isUserValid) {
      throw new UnauthorizedException(
        'User does not exist or invalid credentials',
      );
    }

    await this.userService.updateLastVisit(user.id);

    const tokens = await this.tokenService.generateTokenPair(user, device, ip);

    return tokens;
  }

  public async refresh(
    oldRefreshToken: string,
    device?: string,
    ip?: string,
  ): Promise<JwtTokenPair> {
    const tokens = await this.tokenService.rotateRefreshToken(
      oldRefreshToken,
      device,
      ip,
    );

    return tokens;
  }

  public async logout(refreshToken: string): Promise<void> {
    await this.tokenService.revokeRefreshToken(refreshToken);
  }

  public async logoutAll(refreshToken: string): Promise<void> {
    await this.tokenService.revokeAllRefreshTokens(refreshToken);
  }
}
