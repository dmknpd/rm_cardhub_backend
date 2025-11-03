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
import { LocationController } from './controllers/location.controller';
import { LocationService } from './services/locations.service';
import { LocationRepository } from './repositories/location.repository';
import { Location } from 'src/database/entities/cards/location.entity';
import { Episode } from 'src/database/entities/cards/episode.entity';
import { EpisodeController } from './controllers/episode.controller';
import { EpisodeService } from './services/episode.service';
import { EpisodeRepository } from './repositories/episode.repository';
import { CardEmitterService } from './events/card-emitter.service';
import { CardListenerService } from './events/card-listener.service';
import { ChatModule } from 'src/chat/chat.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Card, CardSet, UserCard, Location, Episode]),
    UserModule,
    ChatModule,
  ],
  controllers: [
    CardController,
    CardSetController,
    UserCardController,
    LocationController,
    EpisodeController,
  ],
  providers: [
    CardService,
    CardRepository,
    CardSetService,
    CardSetRepository,
    UserCardService,
    UserCardRepository,
    LocationService,
    LocationRepository,
    EpisodeService,
    EpisodeRepository,
    CardEmitterService,
    CardListenerService,
  ],
  exports: [CardService, UserCardService, CardEmitterService],
})
export class CardModule {}
