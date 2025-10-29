import { IsNotEmpty } from 'class-validator';

export class CreateChatDto {
  @IsNotEmpty({ message: 'Target UserId is required' })
  targetUserId: number;
}

export class JoinChatDto {
  @IsNotEmpty({ message: 'Chat is required' })
  chatId: number;
}
