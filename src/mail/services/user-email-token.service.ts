import { Injectable } from '@nestjs/common';

import { AbstractService } from 'src/common/services/abstract.service';
import { UserEmailToken } from 'src/database/entities/users/user_email_token.entity';
import { UserEmailTokenRepository } from '../repositories/user-email-token.repository';
import { nanoid } from 'nanoid';

@Injectable()
export class UserEmailTokenService extends AbstractService<
  UserEmailToken,
  UserEmailTokenRepository
> {
  constructor(userEmailTokenRepository: UserEmailTokenRepository) {
    super(userEmailTokenRepository, 'User Email Token');
  }

  public async createToken(userId: number) {
    const token = nanoid(32);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h

    const newToken = await this.create({
      token,
      user: { id: userId },
      expires_at: expiresAt,
    });

    return newToken;
  }
}
