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
import { AlreadyExistsException } from 'src/common/exceptions/already-exist.exception';

@Injectable()
export class ChatService extends AbstractService<Chat, ChatRepository> {
  constructor(
    chatRepository: ChatRepository,
    private readonly userService: UserService,
  ) {
    super(chatRepository, 'Chat');
  }

  public async createChat(userId: number, targetUserId: number): Promise<Chat> {
    if (userId === targetUserId) {
      throw new BadRequestException('Cannot create Chat with yourself');
    }

    const isTargetUserExist = await this.userService.isExists({
      id: targetUserId,
    });

    if (!isTargetUserExist) {
      throw new NotFoundException(
        `User with id ${targetUserId} does not exist`,
      );
    }

    const chatExist = await this.repository.findChatBetweenUsers(
      userId,
      targetUserId,
    );

    if (chatExist) {
      throw new AlreadyExistsException('Chat');
    }

    const chat = await this.create({
      users: [{ id: userId }, { id: targetUserId }],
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

  public async getUserChats(userId: number): Promise<Chat[]> {
    const userChatsPaginated = await this.repository.findUsersChats(userId);

    return userChatsPaginated;
  }

  public async getChatWithUsersById(
    chatId: number,
    userId: number,
  ): Promise<Chat> {
    const userChat = await this.repository.findChatWithUsersById(chatId);

    if (!userChat) {
      throw new NotFoundException(`Chat with id ${chatId} not found`);
    }

    if (!userChat.users.some((user) => user.id === userId)) {
      throw new ForbiddenException(`This Chat does not belong to you`);
    }

    return userChat;
  }

  //TODO: probably need to delete
  public async getUserChatWithMessages(
    chatId: number,
    userId: number,
  ): Promise<Chat> {
    const userChat = await this.repository.findByIdWithMessages(chatId);

    if (!userChat) {
      throw new NotFoundException(`Chat with id ${chatId} not found`);
    }

    if (!userChat.users.some((user) => user.id === userId)) {
      throw new ForbiddenException(`This Chat does not belong to you`);
    }

    return userChat;
  }

  async deleteUserChat(chatId: number, userId: number): Promise<void> {
    const userChat = await this.getChatWithUsersById(chatId, userId);

    await this.deleteById(userChat.id);
  }
}
