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

  public async findOneByGoogleId(googleId: string): Promise<User | null> {
    return this.findOne({ googleId });
  }

  public async updateUserRating(
    userId: number,
    rating: number,
  ): Promise<User | null> {
    const result = await this.update(userId, { rating });

    return result;
  }

  public async markEmailAsConfirmedWithManager(
    manager: EntityManager,
    userId: number,
  ): Promise<void> {
    await manager
      .getRepository(User)
      .update({ id: userId }, { confirmed: true });
  }
}
