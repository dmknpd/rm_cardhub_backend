import { Injectable } from '@nestjs/common';

import { AbstractService } from 'src/common/services/abstract.service';
import { Message } from 'src/database/entities/chats/message.entity';
import { MessageRepository } from '../repositories/message.repository';
import { ChatService } from './chat.service';

@Injectable()
export class MessageService extends AbstractService<
  Message,
  MessageRepository
> {
  constructor(
    messageRepository: MessageRepository,
    private readonly chatService: ChatService,
  ) {
    super(messageRepository, 'Message');
  }

  public async createMessage(chatId: number, userId: number, content: string) {
    await this.chatService.getUserChatWithMessages(chatId, userId);

    const message = await this.repository.create({
      chat: { id: chatId },
      sender: { id: userId },
      content,
    });

    return message;
  }

  public async updateMessage(
    chatId: number,
    userId: number,
    messageId: number,
    content: string,
  ) {
    await this.chatService.getUserChatWithMessages(chatId, userId);

    return this.repository.update(messageId, { content });
  }

  public async getChatMessagesPaginated(
    chatId: number,
    skip: number,
    take: number,
  ): Promise<[Message[], number]> {
    const chatMessagesPaginated =
      await this.repository.findChatMessagesPaginated(chatId, skip, take);

    return chatMessagesPaginated;
  }
}
