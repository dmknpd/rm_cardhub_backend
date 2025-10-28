import { Injectable } from '@nestjs/common';

import { AbstractService } from 'src/common/services/abstract.service';
import { Message } from 'src/database/entities/chats/message.entity';
import { MessageRepository } from '../repositories/message.repository';

@Injectable()
export class MessageService extends AbstractService<
  Message,
  MessageRepository
> {
  constructor(messageRepository: MessageRepository) {
    super(messageRepository, 'Message');
  }
}
