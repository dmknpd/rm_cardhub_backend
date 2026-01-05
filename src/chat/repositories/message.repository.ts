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

  public async findChatMessagesPaginated(
    chatId: number,
    skip: number,
    take: number,
  ): Promise<[Message[], number]> {
    return this.repository
      .createQueryBuilder('message')
      .innerJoin('message.chat', 'chat', 'chat.id = :chatId', { chatId })
      .leftJoinAndSelect('message.sender', 'user')
      .orderBy('message.created_at', 'DESC')
      .skip(skip)
      .take(take)
      .getManyAndCount();
  }

  public async markMessagesAsReadUntil(
    chatId: number,
    userId: number,
    lastSeenMessageId: number,
  ) {
    await this.repository
      .createQueryBuilder()
      .update(Message)
      .set({
        isRead: true,
      })
      .where('chat_id = :chatId', { chatId })
      .andWhere('id <= :lastSeenMessageId', { lastSeenMessageId })
      .andWhere('sender_id != :userId', { userId })
      .andWhere('isRead = false')
      .execute();
  }

  public async findChatMessagesWithSearch(
    chatId: number,
    search: string,
    skip: number,
    take: number,
  ): Promise<[Message[], number]> {
    return this.repository
      .createQueryBuilder('message')
      .innerJoin('message.chat', 'chat', 'chat.id = :chatId', { chatId })
      .leftJoinAndSelect('message.sender', 'sender')
      .where('message.content ILIKE :search', { search: `%${search}%` })
      .orderBy('message.created_at', 'DESC')
      .skip(skip)
      .take(take)
      .getManyAndCount();
  }
}
