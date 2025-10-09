import {
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import bcrypt from 'bcrypt';

import { UserRefreshToken } from 'src/database/entities/users/user_refresh_token.entity';
import { User } from 'src/database/entities/users/user.entity';
import { JwtPayload, JwtTokenPair, RefreshTokenData } from '../types/jwt';

@Injectable()
export class TokenService {
  constructor(
    private config: ConfigService,
    @InjectRepository(UserRefreshToken)
    private refreshTokenRepository: Repository<UserRefreshToken>,
    private jwtService: JwtService,
  ) {}

  // --- Generate ---
  public async generateTokenPair(
    user: User,
    device?: string,
    ip?: string,
  ): Promise<JwtTokenPair> {
    const accessToken = await this.generateAccessToken(user);
    const { token: refreshToken, expiresIn: refreshExpiresIn } =
      await this.generateRefreshToken(user, device, ip);

    return {
      accessToken,
      refreshToken,
      refreshExpiresIn,
    };
  }

  private async generateAccessToken(user: User): Promise<string> {
    const secret = this.config.getOrThrow<string>('JWT_ACCESS_SECRET');
    const expiresIn = this.config.getOrThrow<string>('JWT_ACCESS_EXPIRATION');
    const payload = this.getTokenPayload(user);

    const accessToken = await this.jwtService.signAsync(payload, {
      secret,
      expiresIn,
    });

    return accessToken;
  }

  private async generateRefreshToken(
    user: User,
    device?: string,
    ip?: string,
  ): Promise<RefreshTokenData> {
    const secret = this.config.get<string>('JWT_REFRESH_SECRET');
    const expiresIn = this.config.getOrThrow<string>('JWT_REFRESH_EXPIRATION');
    const payload = this.getTokenPayload(user);

    const refreshToken = await this.jwtService.signAsync(payload, {
      secret,
      expiresIn,
    });

    const hashedToken = await this.hashToken(refreshToken);

    // Expires Date parse 7d => 604_800_000 in ms
    const expiresInMs = this.parseDuration(expiresIn);
    const expiresAt = new Date(Date.now() + expiresInMs);

    // Ensure only one refresh token per device
    if (device) {
      await this.refreshTokenRepository.delete({
        user: { id: user.id },
        device,
      });
    }

    const refreshEntity = this.refreshTokenRepository.create({
      token: hashedToken,
      expires_at: expiresAt,
      user,
      device,
      ip,
    });

    await this.refreshTokenRepository.save(refreshEntity);

    return {
      token: refreshToken,
      expiresIn: expiresInMs,
    };
  }

  // --- Rotate ---
  public async rotateRefreshToken(
    oldRefreshToken: string,
    device?: string,
    ip?: string,
  ): Promise<JwtTokenPair> {
    const tokenEntity = await this.getValidTokenEntity(oldRefreshToken);

    await this.refreshTokenRepository.delete(tokenEntity.id);

    const tokens = await this.generateTokenPair(tokenEntity.user, device, ip);

    return tokens;
  }

  // --- Revoke ---
  public async revokeRefreshToken(token: string): Promise<void> {
    const tokenEntity = await this.getValidTokenEntity(token);

    await this.refreshTokenRepository.delete(tokenEntity.id);
  }

  public async revokeAllRefreshTokens(token: string) {
    const tokenEntity = await this.getValidTokenEntity(token);

    await this.refreshTokenRepository.delete({
      user: { id: tokenEntity.user.id },
    });
  }

  // Throw UnauthorizedException if token is invalid or expired
  private async getValidTokenEntity(token: string): Promise<UserRefreshToken> {
    const tokenEntity = await this.validateRefreshTokenEntity(token);
    if (!tokenEntity) {
      throw new UnauthorizedException('Invalid refresh token');
    }
    return tokenEntity;
  }

  private async validateRefreshTokenEntity(
    refreshToken: string,
  ): Promise<UserRefreshToken | null> {
    const secret = this.config.getOrThrow<string>('JWT_REFRESH_SECRET');

    let payload: JwtPayload;

    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret,
      });
    } catch {
      return null;
    }

    const userRefreshTokens = await this.refreshTokenRepository.find({
      where: { user: { id: payload.sub } },
      relations: ['user'],
    });

    for (const tokenEntity of userRefreshTokens) {
      const isMatch = await this.compareToken(refreshToken, tokenEntity.token);

      if (isMatch) {
        const isExpired =
          tokenEntity.expires_at &&
          tokenEntity.expires_at.getTime() < Date.now();

        if (isExpired) {
          await this.refreshTokenRepository.delete(tokenEntity.id);
          return null;
        }

        return tokenEntity;
      }
    }
    return null;
  }

  // --- Utils ---
  private async hashToken(token: string): Promise<string> {
    const salt = Number(this.config.getOrThrow<number>('BCRYPT_SALT'));
    return bcrypt.hash(token, salt);
  }

  private async compareToken(token: string, hash: string): Promise<boolean> {
    return bcrypt.compare(token, hash);
  }

  private getTokenPayload(user: User): JwtPayload {
    return { sub: user.id, role: user.role };
  }

  private parseDuration(duration: string): number {
    const match = duration.match(/^(\d+)([smhd])$/);
    if (!match) {
      throw new InternalServerErrorException(
        `Invalid duration format in config: "${duration}". Expected format like "15m", "7d".`,
      );
    }

    const value = Number(match[1]);
    const unit = match[2];

    switch (unit) {
      case 's':
        return value * 1000;
      case 'm':
        return value * 60 * 1000;
      case 'h':
        return value * 60 * 60 * 1000;
      case 'd':
        return value * 24 * 60 * 60 * 1000;
      default:
        throw new InternalServerErrorException(
          `Invalid time unit "${unit}" in duration: "${duration}". Use one of [s, m, h, d].`,
        );
    }
  }
}
