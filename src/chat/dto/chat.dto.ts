import { IsNotEmpty } from 'class-validator';

export class CreateChatDto {
  @IsNotEmpty({ message: 'Target UserId is required' })
  targetUserId: number;
}
