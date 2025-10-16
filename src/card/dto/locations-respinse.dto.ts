import { Exclude, Expose } from 'class-transformer';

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
}
