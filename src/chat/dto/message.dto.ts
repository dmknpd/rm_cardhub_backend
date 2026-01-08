import { IsNotEmpty } from 'class-validator';

export class CreateMessageDto {
  @IsNotEmpty({ message: 'Chat id is required' })
  chatId: number;

  @IsNotEmpty({ message: 'Message content is required' })
  content: string;
}

export class UpdateMessageDto extends CreateMessageDto {
  @IsNotEmpty({ message: 'Message id is required' })
  messageId: number;
}

export class DeleteMessageDto {
  @IsNotEmpty({ message: 'Chat id is required' })
  chatId: number;

  @IsNotEmpty({ message: 'Message id is required' })
  messageId: number;
}

export class LoadMoreMessagesDto {
  @IsNotEmpty({ message: 'Chat id is required' })
  chatId: number;

  @IsNotEmpty({ message: 'Skip number is required' })
  skip: number;
}

export class ReadMessagesDto {
  @IsNotEmpty({ message: 'Chat id is required' })
  chatId: number;

  @IsNotEmpty({ message: 'Last Seen Message id is required' })
  lastSeenMessageId: number;
}
