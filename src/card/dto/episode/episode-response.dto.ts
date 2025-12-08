import { Exclude, Expose, Type } from 'class-transformer';
import { CardResponseDto } from '../card/card-response.dto';

@Exclude()
export class EpisodeResponseDto {
  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  air_date: Date;

  @Expose()
  episode: string;

  @Expose()
  created_at: Date;

  @Expose()
  @Type(() => CardResponseDto)
  cards?: CardResponseDto;
}
