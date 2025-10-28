import { Controller } from '@nestjs/common';
import { MessageService } from '../services/message.service';

@Controller('chat/:chatId/messages')
export class MessageController {
  constructor(private readonly messageService: MessageService) {}

  //TODO edit + delete
}
