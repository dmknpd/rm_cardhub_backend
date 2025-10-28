import { Exclude, Expose, Type } from 'class-transformer';

@Exclude()
export class ChatResponseDto {
  @Expose()
  id: number;

  @Expose()
  @Type(() => UserInChatDto)
  users: UserInChatDto[];

  @Expose()
  created_at: Date;
}

class UserInChatDto {
  @Expose()
  id: number;

  @Expose()
  login: string;

  @Expose()
  email: string;
}
