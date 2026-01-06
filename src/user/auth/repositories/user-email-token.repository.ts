import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';

import { AbstractRepository } from 'src/common/repositories/abstract.repository';
import { UserEmailToken } from 'src/database/entities/users/user_email_token.entity';

@Injectable()
export class UserEmailTokenRepository extends AbstractRepository<UserEmailToken> {
  constructor(
    @InjectRepository(UserEmailToken)
    repository: Repository<UserEmailToken>,
  ) {
    super(repository);
  }

  public findByToken(token: string) {
    return this.findOne({ token }, ['user']);
  }

  public async deleteUserTokenWithManager(
    manager: EntityManager,
    userId: number,
  ): Promise<void> {
    await manager
      .getRepository(UserEmailToken)
      .delete({ user: { id: userId } });
  }
}
