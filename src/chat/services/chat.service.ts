import {
  BadRequestException,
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
      throw new BadRequestException('Cannot create chat with yourself');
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
      throw new AlreadyExistsException(this.entityName);
    }

    const chat = await this.create({
      users: [{ id: userId }, { id: targetUserId }],
    });
    return chat;
  }
}
