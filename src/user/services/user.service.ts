import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import bcrypt from 'bcrypt';

import { User } from 'src/database/entities/users/user.entity';
import { AlreadyExistsException } from 'src/common/exceptions/already-exist.exception';
import { UserRepository } from '../repository/user.repository';
import { AbstractService } from 'src/common/services/abstract.service';
import { DeepPartial } from 'typeorm';

@Injectable()
export class UserService extends AbstractService<User, UserRepository> {
  constructor(
    private readonly config: ConfigService,
    userRepository: UserRepository,
  ) {
    super(userRepository);
  }

  public async createUser(
    login: string,
    email: string,
    password: string,
  ): Promise<User> {
    const existingUser = await this.repository.findOneByEmail(email);

    if (existingUser) {
      throw new AlreadyExistsException('User', 'email');
    }

    const hashedPassword = await this.hashPassword(password);

    const userData: DeepPartial<User> = {
      login,
      email,
      password: hashedPassword,
    };

    const user = await this.create(userData);

    return user;
  }

  public async getByEmail(email: string): Promise<User | null> {
    const user = await this.repository.findOneByEmail(email);

    if (!user) {
      throw new NotFoundException(`${this.getEntityName()} not found`);
    }

    return user;
  }

  // --- Utils ---
  public async comparePassword(
    password: string,
    hash: string,
  ): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  private async hashPassword(password: string): Promise<string> {
    const salt = Number(this.config.getOrThrow<number>('BCRYPT_SALT'));
    return bcrypt.hash(password, salt);
  }
}
