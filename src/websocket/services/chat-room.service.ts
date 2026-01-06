import { Injectable, Logger } from '@nestjs/common';

import { ChatService } from '../../chat/services/chat.service';
import { MessageService } from '../../chat/services/message.service';
import { Socket } from 'socket.io';
import { Message } from 'src/database/entities/chats/message.entity';
import { MessageResponseDto } from '../../chat/dto/message-response.dto';
import { plainToInstance } from 'class-transformer';
import { Chat } from 'src/database/entities/chats/chat.entity';
import { UserSessionService } from 'src/websocket/services/users-session.service';

@Injectable()
export class ChatRoomService {
  private readonly MESSAGE_LIMIT = 20;

  constructor(
    private readonly userSessionService: UserSessionService,
    private readonly chatService: ChatService,
    private readonly messageService: MessageService,
  ) {}

  private readonly logger = new Logger(ChatRoomService.name);

  // --- Chat Room ---
  private async joinChatRoom(chatId: number, userId: number, client: Socket) {
    const userSessions = this.userSessionService.getUserSessions(userId);

    if (!userSessions) {
      return;
    }

    const session = userSessions.get(client.id);

    if (session) {
      session.currentChatId = chatId;
    }

    await client.join(`chat_${chatId}`);
  }

  public async leavePreviousChatRoom(
    chatId: number,
    userId: number,
    client: Socket,
  ) {
    const userSessions = this.userSessionService.getUserSessions(userId);

    const session = userSessions?.get(client.id);

    if (session?.currentChatId && session.currentChatId !== chatId) {
      await client.leave(`chat_${session.currentChatId}`);
      session.currentChatId = null;

      this.logger.log(`User ${userId} left chat ${session.currentChatId}`);
    }
  }

  public async leaveChat(chatId: number, userId: number, client: Socket) {
    const userSessions = this.userSessionService.getUserSessions(userId);
    const session = userSessions?.get(client.id);

    if (!session || session.currentChatId !== chatId) return;

    await client.leave(`chat_${chatId}`);
    session.currentChatId = null;
  }

  // --- Chat Events ---
  public async processJoinChat(chatId: number, userId: number, client: Socket) {
    const { users } = await this.chatService.getChatWithUsersById(
      chatId,
      userId,
    );

    await this.leavePreviousChatRoom(chatId, userId, client);

    const [messages, total] =
      await this.messageService.getChatMessagesPaginated(
        chatId,
        0,
        this.MESSAGE_LIMIT,
      );

    const messageResponse = this.convertToMessageResponse(messages);

    await this.joinChatRoom(chatId, userId, client);

    const simplifiedUsers = users.map((user) => ({
      id: user.id,
      login: user.login,
    }));

    return {
      id: chatId,
      users: simplifiedUsers,
      messages: messageResponse,
      total,
      hasMore: total > this.MESSAGE_LIMIT,
    };
  }

  public async processLoadMoreMessages(
    chatId: number,
    userId: number,
    skip: number,
  ) {
    await this.chatService.getChatWithUsersById(chatId, userId);

    const [messages, total] =
      await this.messageService.getChatMessagesPaginated(
        chatId,
        skip,
        this.MESSAGE_LIMIT,
      );

    const messageResponse = this.convertToMessageResponse(messages);

    return {
      id: chatId,
      messages: messageResponse,
      total,
      hasMore: skip + messages.length < total,
    };
  }

  public async processSendMessages(
    chatId: number,
    userId: number,
    content: string,
  ) {
    const chat = await this.chatService.getChatWithUsersById(chatId, userId);

    const message = await this.messageService.createMessage(
      chatId,
      userId,
      content,
    );

    const messageResponse = this.convertToMessageResponse(message);

    const targetUserIds = this.shouldSendChatNotifications(
      chat,
      userId,
      chatId,
    );

    return {
      message: messageResponse,
      targetUserIds,
    };
  }

  public async processUpdateMessage(
    messageId: number,
    userId: number,
    content: string,
  ) {
    const updatedMessage = await this.messageService.updateMessage(
      messageId,
      userId,
      content,
    );

    const messageResponse = this.convertToMessageResponse(updatedMessage);

    return {
      message: messageResponse,
    };
  }

  public async processDeleteMessage(messageId: number, userId: number) {
    await this.messageService.deleteUserMessage(messageId, userId);
  }

  public async processDeleteChat(chatId: number, userId: number) {
    const chat = await this.chatService.getChatWithUsersById(chatId, userId);

    await this.chatService.deleteUserChat(chatId, userId);

    return {
      userIds: chat.users.map((u) => u.id),
    };
  }

  public async processReadMessages(
    chatId: number,
    userId: number,
    lastSeenMessageId: number,
  ) {
    await this.messageService.markMessagesAsReadUntil(
      chatId,
      userId,
      lastSeenMessageId,
    );
  }

  // --- Utils ---
  private convertToMessageResponse(messages: Message[]): MessageResponseDto[];
  private convertToMessageResponse(message: Message): MessageResponseDto;
  private convertToMessageResponse(
    messages: Message | Message[],
  ): MessageResponseDto | MessageResponseDto[] {
    return plainToInstance(MessageResponseDto, messages, {
      excludeExtraneousValues: true,
    });
  }

  shouldSendChatNotifications(chat: Chat, senderId: number, chatId: number) {
    const targets: number[] = [];

    for (const user of chat.users) {
      if (user.id === senderId) continue;

      const userSessions = this.userSessionService.getUserSessions(user.id);

      if (!userSessions) continue;

      const isViewingChat = Array.from(userSessions.values()).some(
        (session) => session.currentChatId === chatId,
      );

      if (!isViewingChat) {
        targets.push(user.id);
      }
    }

    return targets;
  }
}
