import { IsNotEmpty } from 'class-validator';

export class CreateMessageDto {
  @IsNotEmpty({ message: 'Message content is required' })
  content: string;
}

export class UpdateMessageDto extends CreateMessageDto {}
