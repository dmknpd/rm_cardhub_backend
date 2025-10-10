import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { UserRefreshToken } from 'src/database/entities/users/user_refresh_token.entity';
import { AbstractRepository } from 'src/common/repositories/abstract.repository';

@Injectable()
export class TokenRepository extends AbstractRepository<UserRefreshToken> {
  constructor(
    @InjectRepository(UserRefreshToken)
    protected readonly repository: Repository<UserRefreshToken>,
  ) {
    super(repository);
  }

  public async findAllByUserId(userId: number): Promise<UserRefreshToken[]> {
    return this.findAllWithWhere({ user: { id: userId } }, ['user']);
  }

  public async deleteAllByUser(userId: number): Promise<void> {
    await this.delete({
      user: { id: userId },
    });
  }

  public async deleteByUserAndDevice(
    userId: number,
    device: string,
  ): Promise<void> {
    await this.delete({
      user: { id: userId },
      device,
    });
  }
}
