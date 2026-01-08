import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { AbstractService } from 'src/common/services/abstract.service';
import { ChatRepository } from '../repositories/chat.repository';
import { Chat } from 'src/database/entities/chats/chat.entity';
import { UserService } from 'src/user/services/user.service';

@Injectable()
export class ChatService extends AbstractService<Chat, ChatRepository> {
  constructor(
    chatRepository: ChatRepository,
    private readonly userService: UserService,
  ) {
    super(chatRepository, 'Chat');
  }

  public async createChat(creatorId: number, userIds: number[]): Promise<Chat> {
    const uniqueUserIds = [...new Set([creatorId, ...userIds])];

    if (uniqueUserIds.length < 2) {
      throw new BadRequestException('Chat must have at least 2 user');
    }

    const usersExist = await this.userService.isAllExists(uniqueUserIds);

    if (!usersExist) {
      throw new NotFoundException('One or more users do not exist');
    }

    const chatExist = await this.repository.findChatByUsers(uniqueUserIds);

    if (chatExist) {
      return chatExist;
    }

    const chat = await this.create({
      users: uniqueUserIds.map((id) => ({ id })),
    });

    return chat;
  }

  public async getUserChatsPaginated(
    userId: number,
    skip: number,
    take: number,
  ): Promise<[Chat[], number]> {
    const userChatsPaginated = await this.repository.findUsersChatsPaginated(
      userId,
      skip,
      take,
    );

    return userChatsPaginated;
  }

  public async getUserChats(userId: number, search?: string): Promise<Chat[]> {
    return this.repository.findUsersChats(userId, search);
  }

  public async getChatWithUsersById(
    chatId: number,
    userId: number,
  ): Promise<Chat> {
    const chat = await this.repository.findChatWithUsersById(chatId);

    if (!chat) {
      throw new NotFoundException(`Chat with id ${chatId} not found`);
    }

    const isMember = chat.users.some((user) => user.id === userId);

    if (!isMember) {
      throw new ForbiddenException(`This Chat does not belong to you`);
    }

    return chat;
  }

  async deleteUserChat(chatId: number, userId: number): Promise<void> {
    await this.getChatWithUsersById(chatId, userId);

    await this.deleteById(chatId);
  }
}
