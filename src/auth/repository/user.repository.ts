import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { User } from 'src/database/entities/users/user.entity';
import { AbstractRepository } from 'src/common/repositories/abstract.repository';

@Injectable()
export class UserRepository extends AbstractRepository<User> {
  constructor(
    @InjectRepository(User)
    protected readonly repository: Repository<User>,
  ) {
    super(repository);
  }

  public async findOneByEmail(email: string): Promise<User | null> {
    return this.findOne({ email });
  }
}
