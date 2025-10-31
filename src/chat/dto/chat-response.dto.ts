import { Exclude, Expose, Type } from 'class-transformer';
import { MessageResponseDto } from './message-response.dto';

class UserInChatDto {
  @Expose()
  id: number;

  @Expose()
  login: string;
}

@Exclude()
export class ChatResponseDto {
  @Expose()
  id: number;

  @Expose()
  @Type(() => UserInChatDto)
  users: UserInChatDto[];

  @Expose()
  @Type(() => MessageResponseDto)
  messages?: MessageResponseDto[];

  @Expose()
  created_at: Date;
}
