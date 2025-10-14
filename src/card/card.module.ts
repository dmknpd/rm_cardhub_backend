import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Card } from 'src/database/entities/cards/card.entity';
import { CardController } from './controllers/card.controller';
import { CardService } from './services/card.service';
import { CardRepository } from './repositories/card.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Card])],
  controllers: [CardController],
  providers: [CardService, CardRepository],
})
export class CardModule {}
