import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import bcrypt from 'bcrypt';

import { User } from 'src/database/entities/users/user.entity';

@Injectable()
export class UserService {
  constructor(
    private config: ConfigService,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  public async create(
    login: string,
    email: string,
    password: string,
  ): Promise<User> {
    const existingUser = await this.userRepository.findOne({
      where: [{ login }, { email }],
    });

    if (existingUser) {
      if (existingUser.email === email) {
        throw new ConflictException('Email already exists');
      }
      throw new ConflictException('Login already exists');
    }

    const hashedPassword = await this.hashPassword(password);

    const user = this.userRepository.create({
      login,
      email,
      password: hashedPassword,
    });

    return this.userRepository.save(user);
  }

  public async findByLoginOrEmail(loginOrEmail: string): Promise<User | null> {
    const user = await this.userRepository.findOne({
      where: [{ login: loginOrEmail }, { email: loginOrEmail }],
    });

    return user;
  }

  public async getById(id: number): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });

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
