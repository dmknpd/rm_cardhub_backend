import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AbstractRepository } from 'src/common/repositories/abstract.repository';
import { Chat } from 'src/database/entities/chats/chat.entity';

@Injectable()
export class ChatRepository extends AbstractRepository<Chat> {
  constructor(
    @InjectRepository(Chat)
    repository: Repository<Chat>,
  ) {
    super(repository);
  }

  public async findChatBetweenUsers(
    userId: number,
    targetUserId: number,
  ): Promise<Chat | null> {
    const chat = await this.repository
      .createQueryBuilder('chat')
      .leftJoinAndSelect('chat.users', 'user')
      .groupBy('chat.id')
      .having('COUNT(user.id) = 2')
      .andHaving('SUM(CASE WHEN user.id IN (:...ids) THEN 1 ELSE 0 END) = 2')
      .setParameter('ids', [userId, targetUserId])
      .getOne();

    return chat;
  }
}
