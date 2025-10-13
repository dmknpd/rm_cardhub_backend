import { Exclude, Expose } from 'class-transformer';

@Exclude()
export class UserResponseDto {
  @Expose()
  id: number;

  @Expose()
  login: string;

  @Expose()
  rating: number;

  @Expose()
  last_visit_date: Date;

  @Expose()
  created_at: Date;
}
