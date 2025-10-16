import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AbstractRepository } from 'src/common/repositories/abstract.repository';
import { UserCard } from 'src/database/entities/users/user_card.entity';

@Injectable()
export class UserCardRepository extends AbstractRepository<UserCard> {
  constructor(
    @InjectRepository(UserCard)
    repository: Repository<UserCard>,
  ) {
    super(repository);
  }
}
