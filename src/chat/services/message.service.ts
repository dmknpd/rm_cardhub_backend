import { ForbiddenException, Injectable } from '@nestjs/common';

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
    await this.chatService.getChatWithUsersById(chatId, userId);

    const message = await this.repository.create({
      chat: { id: chatId },
      sender: { id: userId },
      content,
    });

    return this.getUserMessage(message.id, userId);
  }

  public async updateMessage(
    messageId: number,
    userId: number,
    content: string,
  ): Promise<Message> {
    await this.getUserMessage(messageId, userId);

    return this.update(messageId, { content });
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

  public async getUserMessage(messageId: number, userId: number) {
    const message = await this.getById(messageId, ['sender']);

    if (message.sender.id !== userId) {
      throw new ForbiddenException(`This message does not belong to you`);
    }

    return message;
  }

  public async deleteUserMessage(
    messageId: number,
    userId: number,
  ): Promise<void> {
    await this.getUserMessage(messageId, userId);

    await this.deleteById(messageId);
  }
}
