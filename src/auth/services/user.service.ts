import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import bcrypt from 'bcrypt';

import { User } from 'src/database/entities/users/user.entity';
import { AlreadyExistsException } from 'src/common/exceptions/already-exist.exception';
import { UserRepository } from '../repository/user.repository';

@Injectable()
export class UserService {
  constructor(
    private config: ConfigService,
    private userRepository: UserRepository,
  ) {}

  public async create(
    login: string,
    email: string,
    password: string,
  ): Promise<User> {
    const existingUser = await this.userRepository.findOneByEmail(email);

    if (existingUser) {
      throw new AlreadyExistsException('User', 'email');
    }

    const hashedPassword = await this.hashPassword(password);

    const user = await this.userRepository.create({
      login,
      email,
      password: hashedPassword,
    });

    return user;
  }

  public async getByEmail(email: string): Promise<User | null> {
    const user = await this.userRepository.findOneByEmail(email);

    return user;
  }

  public async getById(id: number): Promise<User> {
    const user = await this.userRepository.findOneById(id);

    if (!user) {
      throw new NotFoundException('User not found');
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
