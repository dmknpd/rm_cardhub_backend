import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';

import { User } from 'src/database/entities/users/user.entity';
import { AbstractRepository } from 'src/common/repositories/abstract.repository';

@Injectable()
export class UserRepository extends AbstractRepository<User> {
  constructor(
    @InjectRepository(User)
    repository: Repository<User>,
  ) {
    super(repository);
  }

  public async findOneByEmail(email: string): Promise<User | null> {
    return this.findOne({ email });
  }

  public async updateUserRatingWithManager(
    manager: EntityManager,
    userId: number,
    rating: number,
  ): Promise<boolean> {
    const result = await manager.update(User, { id: userId }, { rating });

    return (result.affected ?? 0) > 0;
  }
}
