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
      .select('chat')
      .getOne();

    return chat;
  }

  public async findChatByUsers(userIds: number[]): Promise<Chat | null> {
    const count = userIds.length;

    return this.repository
      .createQueryBuilder('chat')
      .leftJoinAndSelect('chat.users', 'user')
      .groupBy('chat.id')
      .having('COUNT(user.id) = :count', { count })
      .andHaving(
        'SUM(CASE WHEN user.id IN (:...ids) THEN 1 ELSE 0 END) = :count',
        {
          ids: userIds,
          count,
        },
      )
      .select('chat')
      .getOne();
  }

  public async findUsersChatsPaginated(
    userId: number,
    skip: number,
    take: number,
  ): Promise<[Chat[], number]> {
    return this.repository
      .createQueryBuilder('chat')
      .innerJoin('chat.users', 'filterUser', 'filterUser.id = :userId', {
        userId,
      })
      .leftJoinAndSelect('chat.users', 'user')
      .skip(skip)
      .take(take)
      .getManyAndCount();
  }

  public async findUsersChats(
    userId: number,
    search?: string,
  ): Promise<Chat[]> {
    const lastMessageSubQuery = this.repository
      .createQueryBuilder()
      .subQuery()
      .select('m.chat_id', 'chat_id')
      .addSelect('MAX(m.created_at)', 'last_created_at')
      .from('messages', 'm')
      .groupBy('m.chat_id')
      .getQuery();

    const qb = this.repository
      .createQueryBuilder('chat')

      .innerJoin('chat.users', 'currentUser', 'currentUser.id = :userId', {
        userId,
      })

      .innerJoin('chat.users', 'companion', 'companion.id != :userId', {
        userId,
      })

      .leftJoinAndSelect('chat.users', 'user')

      .leftJoin(
        lastMessageSubQuery,
        'last_message',
        'last_message.chat_id = chat.id',
      )

      .leftJoinAndSelect(
        'chat.messages',
        'message',
        'message.created_at = last_message.last_created_at',
      )

      .leftJoinAndSelect('message.sender', 'sender')

      .orderBy('last_message.last_created_at', 'DESC', 'NULLS LAST');

    if (search) {
      qb.andWhere('companion.login ILIKE :search', {
        search: `%${search}%`,
      });
    }

    return qb.getMany();
  }

  public async findByIdWithMessages(userChatId: number): Promise<Chat | null> {
    return this.findOne({ id: userChatId }, [
      'messages',
      'users',
      'messages.sender',
    ]);
  }

  public async findChatWithUsersById(userChatId: number): Promise<Chat | null> {
    return this.findOne({ id: userChatId }, ['users']);
  }
}
