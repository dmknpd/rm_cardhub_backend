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

@Module({
  imports: [TypeOrmModule.forFeature([Card, CardSet])],
  controllers: [CardController, CardSetController],
  providers: [CardService, CardRepository, CardSetService, CardSetRepository],
  exports: [CardService],
})
export class CardModule {}
