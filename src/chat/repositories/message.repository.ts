import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AbstractRepository } from 'src/common/repositories/abstract.repository';
import { Message } from 'src/database/entities/chats/message.entity';

@Injectable()
export class MessageRepository extends AbstractRepository<Message> {
  constructor(
    @InjectRepository(Message)
    repository: Repository<Message>,
  ) {
    super(repository);
  }
}
