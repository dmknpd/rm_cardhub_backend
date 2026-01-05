import { Exclude, Expose, Type } from 'class-transformer';
import {
  CardRarity,
  CardSource,
} from 'src/database/entities/cards/card.entity';
import { UserRole } from 'src/database/entities/users/user.entity';
import { UserResponseDto } from 'src/user/dto/user-response.dto';
import { LocationResponseDto } from '../location/locations-response.dto';
import { EpisodeResponseDto } from '../episode/episode-response.dto';

@Exclude()
export class CardResponseDto {
  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  image: string;

  @Expose()
  character_type: string;

  @Expose()
  rarity: CardRarity;

  @Expose()
  active: boolean;

  @Expose({ groups: [UserRole.ADMIN] })
  source: CardSource;

  @Expose()
  created_at: Date;

  @Expose({ groups: [UserRole.ADMIN] })
  @Type(() => UserResponseDto)
  createdBy?: UserResponseDto;

  @Expose()
  @Type(() => LocationResponseDto)
  location?: LocationResponseDto;

  @Expose()
  @Type(() => EpisodeResponseDto)
  episodes?: EpisodeResponseDto;
}

export class CardWithCollectedDto extends CardResponseDto {
  @Expose()
  isCollected: boolean;
}

export class CardWithTrackedDto extends CardResponseDto {
  @Expose()
  isTracked: boolean;
}
