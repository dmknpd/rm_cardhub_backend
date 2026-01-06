import { Injectable, UnauthorizedException } from '@nestjs/common';

import { UserService } from 'src/user/services/user.service';
import { TokenService } from './token.service';
import { JwtTokenPair, RefreshTokenData } from '../types/jwt';
import { GoogleUser } from '../types/GoogleUser';
import { MailService } from 'src/mail/services/mail.service';
import { UserEmailTokenService } from './user-email-token.service';
import { DataSource } from 'typeorm';

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private tokenService: TokenService,
    private userEmailTokenService: UserEmailTokenService,
    private mailService: MailService,
    private dataSource: DataSource,
  ) {}

  public async register(
    login: string,
    email: string,
    password: string,
  ): Promise<void> {
    const user = await this.userService.createUser(login, email, password); //TODO: add transaction

    const { token } = await this.userEmailTokenService.createConfirmationToken(
      user.id,
    );

    await this.mailService.sendVerificationEmail(user, token); //TODO: add event
  }

  public async confirmEmail(token: string): Promise<void> {
    const tokenEntity = await this.userEmailTokenService.validateToken(token);

    await this.dataSource.transaction(async (manager) => {
      await this.userService.markEmailAsConfirmedWithManager(
        manager,
        tokenEntity.user.id,
      );

      await this.userEmailTokenService.deleteUserTokenWithManager(
        manager,
        tokenEntity.user.id,
      );
    });
  }

  public async login(
    email: string,
    password: string,
    device?: string,
    ip?: string,
  ): Promise<JwtTokenPair> {
    const user = await this.userService.getByEmail(email);

    if (!user) {
      throw new UnauthorizedException(
        'User does not exist or invalid credentials',
      );
    }

    if (!user.password) {
      throw new UnauthorizedException(
        'This account uses social login. Use Google to sign in.',
      );
    }

    if (!user.confirmed) {
      throw new UnauthorizedException(
        'Email not confirmed. Please check your inbox.',
      );
    }

    const isUserValid = await this.userService.comparePassword(
      password,
      user.password,
    );

    if (!isUserValid) {
      throw new UnauthorizedException(
        'User does not exist or invalid credentials',
      );
    }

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

  // --- Google ---
  public async loginOrRegisterOAuth(
    googleUser: GoogleUser,
    device?: string,
    ip?: string,
  ): Promise<RefreshTokenData> {
    const { googleId, email, login } = googleUser;

    let user = await this.userService.getByGoogleId(googleId);

    if (!user) {
      user = await this.userService.getByEmail(email);

      if (user) {
        await this.userService.setGoogleId(user.id, googleId);
      } else {
        user = await this.userService.createOAuthUser(login, email, googleId);
      }
    }

    const tokens = await this.tokenService.generateTokenPair(user, device, ip);

    return {
      token: tokens.refreshToken,
      expiresIn: tokens.refreshExpiresIn,
    };
  }
}
