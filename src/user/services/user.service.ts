import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import bcrypt from 'bcrypt';

import { User, UserRole } from 'src/database/entities/users/user.entity';
import { AlreadyExistsException } from 'src/common/exceptions/already-exist.exception';
import { UserRepository } from '../repositories/user.repository';
import { AbstractService } from 'src/common/services/abstract.service';
import { UpdateUserDto, UpdateUserPasswordDto } from '../dto/update-user.dto';
import { TransactionService } from 'src/transaction/services/transaction.service';
import { PaymentService } from 'src/transaction/services/payment.service';
import { nanoid } from 'nanoid';
import { ValidationException } from 'src/common/exceptions/validation.exception';
import { EntityManager, In } from 'typeorm';

@Injectable()
export class UserService extends AbstractService<User, UserRepository> {
  constructor(
    private readonly config: ConfigService,
    private readonly transactionService: TransactionService,
    private readonly paymentService: PaymentService,

    userRepository: UserRepository,
  ) {
    super(userRepository, 'User', 'login');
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

    const user = await this.create({
      login,
      email,
      password: hashedPassword,
    });

    return user;
  }

  public async createOAuthUser(
    login: string,
    email: string,
    googleId: string,
  ): Promise<User> {
    const uniqueLogin = await this.generateUniqueLogin(login);

    const user = await this.create({
      login: uniqueLogin,
      email,
      googleId,
      confirmed: true,
    });

    return user;
  }

  // --- Update ---
  public async updateUser(
    userId: number,
    dto: UpdateUserDto,
  ): Promise<User | null> {
    const { email, login } = dto;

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

    return this.update(userId, { login, email });
  }

  public async updateUserPassword(
    userId: number,
    dto: UpdateUserPasswordDto,
  ): Promise<User | null> {
    const { oldPassword, password } = dto;

    const user = await this.getById(userId);

    if (!user.password) {
      const hashedPassword = await this.hashPassword(password);
      return this.update(userId, { password: hashedPassword });
    }

    if (!oldPassword) {
      throw new ValidationException({
        oldPassword: ['Old password is required'],
      });
    }

    const isOldPasswordValid = await this.comparePassword(
      oldPassword,
      user.password,
    );

    if (!isOldPasswordValid) {
      throw new ValidationException({
        oldPassword: ['Old password is incorrect'],
      });
    }

    const isSamePassword = await this.comparePassword(password, user.password);

    if (isSamePassword) {
      throw new ValidationException({
        password: ['New password must be different from old password'],
      });
    }

    const hashedPassword = await this.hashPassword(password);
    return this.update(userId, { password: hashedPassword });
  }

  public async markEmailAsConfirmedWithManager(
    manager: EntityManager,
    userId: number,
  ): Promise<void> {
    await this.repository.markEmailAsConfirmedWithManager(manager, userId);
  }

  public async getByEmail(email: string): Promise<User | null> {
    const user = await this.repository.findOneByEmail(email);

    return user;
  }

  public async getByGoogleId(googleId: string): Promise<User | null> {
    const user = await this.repository.findOneByGoogleId(googleId);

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
    return this.repository.updateUserRating(userId, rating);
  }

  public async incrementRating(
    userId: number,
    amount: number = 1,
  ): Promise<User | null> {
    const user = await this.getById(userId);

    const newRating = user.rating + amount;

    return this.repository.updateUserRating(userId, newRating);
  }

  public async decrementRating(
    userId: number,
    amount: number = 1,
  ): Promise<User | null> {
    const user = await this.getById(userId);

    const newRating = Math.max(0, user.rating - amount);

    return this.repository.updateUserRating(userId, newRating);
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

  public async isAllExists(ids: number[]): Promise<boolean> {
    const count = await this.repository.count({
      where: { id: In(ids) },
    });

    return count === ids.length;
  }

  // --- Google ---
  public async setGoogleId(
    userId: number,
    googleId: string,
  ): Promise<User | null> {
    return this.update(userId, { googleId });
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

  private async generateUniqueLogin(base: string): Promise<string> {
    let login = base;
    let exists = await this.isExists({ login });

    while (exists) {
      const id = nanoid(7);
      login = `${base}_${id}`;
      exists = await this.isExists({ login });
    }

    return login;
  }
}
