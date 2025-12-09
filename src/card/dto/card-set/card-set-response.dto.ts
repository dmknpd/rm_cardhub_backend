import { Exclude, Expose, Type } from 'class-transformer';
import { CardWithCollectedDto } from '../card/card-response.dto';

@Exclude()
export class CardSetResponseDto {
  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  bonus_rating: number;

  @Expose()
  created_at: Date;

  @Expose()
  @Type(() => CardWithCollectedDto)
  cards?: CardWithCollectedDto;
}
