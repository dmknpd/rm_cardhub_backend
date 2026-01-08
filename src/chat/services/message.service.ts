import { ForbiddenException, Injectable } from '@nestjs/common';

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

  public async createMessage(chatId: number, userId: number, content: string) {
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

    await this.update(messageId, { content });

    return this.getByIdWithSender(messageId);
  }

  public async getChatMessagesPaginated(
    chatId: number,
    skip: number,
    take: number,
  ): Promise<[Message[], number]> {
    const [messages, total] = await this.repository.findChatMessagesPaginated(
      chatId,
      skip,
      take,
    );

    return [messages.reverse(), total];
  }

  public async getByIdWithSender(id: number) {
    return super.getById(id, ['sender']);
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

  public async markMessagesAsReadUntil(
    chatId: number,
    userId: number,
    lastSeenMessageId: number,
  ) {
    await this.repository.markMessagesAsReadUntil(
      chatId,
      userId,
      lastSeenMessageId,
    );
  }

  public async getChatMessagesWithSearch(
    chatId: number,
    skip: number,
    take: number,
    search: string,
  ): Promise<[Message[], number]> {
    return this.repository.findChatMessagesWithSearch(
      chatId,
      search,
      skip,
      take,
    );
  }
}
