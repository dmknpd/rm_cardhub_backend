import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { User } from 'src/database/entities/users/user.entity';
import { UserService } from './services/user.service';
import { UserRepository } from './repositories/user.repository';
import { UserController } from './controllers/user.controller';
import { UserCardService } from './services/user-card.service';
import { UserCardRepository } from './repositories/user-card.repository';
import { UserCardController } from './controllers/user-card.controller';
import { UserCard } from 'src/database/entities/users/user_card.entity';
import { CardModule } from 'src/card/card.module';

@Module({
  imports: [TypeOrmModule.forFeature([User, UserCard]), CardModule],
  controllers: [UserController, UserCardController],
  providers: [UserService, UserRepository, UserCardService, UserCardRepository],
  exports: [UserService],
})
export class UserModule {}
