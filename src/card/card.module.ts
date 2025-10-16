import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Card } from 'src/database/entities/cards/card.entity';
import { CardController } from './controllers/card.controller';
import { CardService } from './services/card.service';
import { CardRepository } from './repositories/card.repository';
import { CardSet } from 'src/database/entities/cards/card_set.entity';
import { CardSetController } from './controllers/card-set.controller';
import { CardSetService } from './services/card-set.service';
import { CardSetRepository } from './repositories/card-set.repository';
import { UserCardService } from './services/user-card.service';
import { UserModule } from 'src/user/user.module';
import { UserCardController } from './controllers/user-card.controller';
import { UserCardRepository } from './repositories/user-card.repository';
import { UserCard } from 'src/database/entities/users/user_card.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Card, CardSet, UserCard]), UserModule],
  controllers: [CardController, CardSetController, UserCardController],
  providers: [
    CardService,
    CardRepository,
    CardSetService,
    CardSetRepository,
    UserCardService,
    UserCardRepository,
  ],
  exports: [CardService],
})
export class CardModule {}
