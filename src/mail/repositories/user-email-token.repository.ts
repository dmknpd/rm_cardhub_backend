import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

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
}
