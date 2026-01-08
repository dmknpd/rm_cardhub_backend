import { IsNotEmpty } from 'class-validator';

export class CreateChatDto {
  @IsNotEmpty({ message: 'UserIds is required' })
  userIds: number[];
}

export class ChatDto {
  @IsNotEmpty({ message: 'Chat id is required' })
  chatId: number;
}
