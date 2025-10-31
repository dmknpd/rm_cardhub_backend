import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import bcrypt from 'bcrypt';

import { User, UserRole } from 'src/database/entities/users/user.entity';
import { AlreadyExistsException } from 'src/common/exceptions/already-exist.exception';
import { UserRepository } from '../repositories/user.repository';
import { AbstractService } from 'src/common/services/abstract.service';
import { DeepPartial, EntityManager } from 'typeorm';
import { UpdateUserDto } from '../dto/update-user.dto';
import { TransactionService } from 'src/transaction/services/transaction.service';
import { PaymentService } from 'src/transaction/services/payment.service';

@Injectable()
export class UserService extends AbstractService<User, UserRepository> {
  constructor(
    private readonly config: ConfigService,
    private readonly transactionService: TransactionService,
    private readonly paymentService: PaymentService,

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

  public async incrementRatingWithManager(
    manager: EntityManager,
    user: User,
    amount: number,
  ): Promise<boolean> {
    const userId = user.id;
    const newRating = user.rating + amount;

    return this.repository.updateUserRatingWithManager(
      manager,
      userId,
      newRating,
    );
  }

  public async decrementRatingWithManager(
    manager: EntityManager,
    user: User,
    amount: number,
  ): Promise<boolean> {
    const userId = user.id;
    const newRating = Math.max(0, user.rating - amount);

    return this.repository.updateUserRatingWithManager(
      manager,
      userId,
      newRating,
    );
  }

  // --- Balance ---
  public async getUserBalance(userId: number): Promise<number> {
    const existingUser = await this.isExists({ id: userId });

    if (!existingUser) {
      throw new NotFoundException(`${this.entityName} not found`);
    }

    const total_deposit =
      await this.paymentService.getCompletedDepositsByUserId(userId);

    const { total_bids, total_refunds, total_payments } =
      await this.transactionService.getAuctionTransactionsByUserId(userId);

    const balance = total_deposit + total_payments + total_refunds - total_bids;

    return balance;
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
