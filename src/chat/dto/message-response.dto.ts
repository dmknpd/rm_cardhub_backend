import { Exclude, Expose, Type } from 'class-transformer';

class SenderDto {
  @Expose()
  id: number;

  @Expose()
  login: string;
}

@Exclude()
export class MessageResponseDto {
  @Expose()
  id: number;

  @Expose()
  content: string;

  @Expose()
  isRead: boolean;

  @Expose()
  @Type(() => SenderDto)
  sender: SenderDto;

  @Expose()
  created_at: Date;
}
