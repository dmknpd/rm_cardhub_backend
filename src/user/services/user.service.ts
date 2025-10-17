import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import bcrypt from 'bcrypt';

import { User, UserRole } from 'src/database/entities/users/user.entity';
import { AlreadyExistsException } from 'src/common/exceptions/already-exist.exception';
import { UserRepository } from '../repositories/user.repository';
import { AbstractService } from 'src/common/services/abstract.service';
import { DeepPartial } from 'typeorm';
import { UpdateUserDto } from '../dto/update-user.dto';

@Injectable()
export class UserService extends AbstractService<User, UserRepository> {
  constructor(
    private readonly config: ConfigService,
    userRepository: UserRepository,
  ) {
    super(userRepository, 'User');
  }

  public async createUser(
    login: string,
    email: string,
    password: string,
  ): Promise<User> {
    const existingUser = await this.isExists({ email });

    if (existingUser) {
      throw new AlreadyExistsException(this.entityName, 'email');
    }

    const existingLogin = await this.isExists({ login });

    if (existingLogin) {
      throw new AlreadyExistsException(this.entityName, 'login');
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

  // --- Update ---
  public async updateUser(
    userId: number,
    dto: UpdateUserDto,
  ): Promise<User | null> {
    const { email, login } = dto;
    let { password } = dto;

    const user = await this.getById(userId);

    if (email && email !== user.email) {
      const existingUser = await this.isExists({ email });

      if (existingUser) {
        throw new AlreadyExistsException(this.entityName, 'email');
      }
    }

    if (login && login !== user.login) {
      const existingLogin = await this.isExists({ login });

      if (existingLogin) {
        throw new AlreadyExistsException(this.entityName, 'login');
      }
    }

    if (password) {
      password = await this.hashPassword(password);
    }

    return this.update(userId, { login, email, password });
  }

  public async getByEmail(email: string): Promise<User | null> {
    const user = await this.repository.findOneByEmail(email);

    return user;
  }

  public async setRole(userId: number, role: UserRole): Promise<User | null> {
    return this.update(userId, { role });
  }

  public async updateLastVisit(userId: number): Promise<void> {
    await this.repository.update(userId, {
      last_visit_date: new Date(),
    });
  }

  // --- Rating ---
  public async setRating(userId: number, rating: number): Promise<User | null> {
    return this.update(userId, { rating });
  }

  public async incrementRating(
    userId: number,
    amount: number = 1,
  ): Promise<User | null> {
    const user = await this.getById(userId);

    const newRating = user.rating + amount;

    return this.update(userId, { rating: newRating });
  }

  public async decrementRating(
    userId: number,
    amount: number = 1,
  ): Promise<User | null> {
    const user = await this.getById(userId);

    const newRating = Math.max(0, user.rating - amount);

    return this.update(userId, { rating: newRating });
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
