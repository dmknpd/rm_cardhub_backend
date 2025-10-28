import { Exclude, Expose, Type } from 'class-transformer';

@Exclude()
export class MessageResponseDto {
  @Expose()
  id: number;

  @Expose()
  content: string;

  @Expose()
  @Type(() => SenderDto)
  sender: SenderDto;

  @Expose()
  created_at: Date;
}

class SenderDto {
  @Expose()
  id: number;

  @Expose()
  login: string;
}
