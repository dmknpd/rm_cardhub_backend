import { IsNotEmpty } from 'class-validator';

export class CreateChatDto {
  @IsNotEmpty({ message: 'Target UserId is required' })
  targetUserId: number;
}

export class ChatDto {
  @IsNotEmpty({ message: 'Chat id is required' })
  chatId: number;
}
