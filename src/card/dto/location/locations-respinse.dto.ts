import { Exclude, Expose, Type } from 'class-transformer';
import { CardResponseDto } from '../card/card-response.dto';

@Exclude()
export class LocationResponseDto {
  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  type: string;

  @Expose()
  dimension: string;

  @Expose()
  url: string;

  @Expose()
  created_at: Date;

  @Expose()
  @Type(() => CardResponseDto)
  cards?: CardResponseDto;
}
