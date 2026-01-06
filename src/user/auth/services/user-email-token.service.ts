import { BadRequestException, Injectable } from '@nestjs/common';

import { AbstractService } from 'src/common/services/abstract.service';
import { UserEmailToken } from 'src/database/entities/users/user_email_token.entity';
import { UserEmailTokenRepository } from '../repositories/user-email-token.repository';
import { nanoid } from 'nanoid';
import { UserService } from 'src/user/services/user.service';
import { EntityManager } from 'typeorm';

@Injectable()
export class UserEmailTokenService extends AbstractService<
  UserEmailToken,
  UserEmailTokenRepository
> {
  constructor(
    private userService: UserService,
    userEmailTokenRepository: UserEmailTokenRepository,
  ) {
    super(userEmailTokenRepository, 'User Email Token');
  }

  public async createToken(userId: number) {
    await this.deleteUserToken(userId);

    const token = nanoid(32);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h

    const newToken = await this.create({
      token,
      user: { id: userId },
      expires_at: expiresAt,
    });

    return newToken;
  }

  public async validateToken(token: string): Promise<UserEmailToken> {
    const tokenEntity = await this.repository.findByToken(token);

    if (!tokenEntity) {
      throw new BadRequestException('Invalid verification token');
    }

    if (tokenEntity.expires_at < new Date()) {
      await this.deleteById(tokenEntity.id);
      throw new BadRequestException('Verification token expired');
    }

    return tokenEntity;
  }

  public getByToken(token: string) {
    return this.repository.findByToken(token);
  }

  public async deleteUserToken(userId: number) {
    await this.repository.delete({ user: { id: userId } });
  }

  public async deleteUserTokenWithManager(
    manager: EntityManager,
    userId: number,
  ): Promise<void> {
    await this.repository.deleteUserTokenWithManager(manager, userId);
  }
}
