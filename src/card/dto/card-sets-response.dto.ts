import { Exclude, Expose } from 'class-transformer';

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
}
