import { Exclude, Expose } from 'class-transformer';
import {
  CardRarity,
  CardSource,
} from 'src/database/entities/cards/card.entity';
import { UserRole } from 'src/database/entities/users/user.entity';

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
}
