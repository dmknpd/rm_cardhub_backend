import { Injectable, Logger } from '@nestjs/common';

import { ChatService } from './chat.service';
import { MessageService } from './message.service';
import { Socket } from 'socket.io';
import { Message } from 'src/database/entities/chats/message.entity';
import { MessageResponseDto } from '../dto/message-response.dto';
import { plainToInstance } from 'class-transformer';
import { Chat } from 'src/database/entities/chats/chat.entity';

interface UserSession {
  socketId: string;
  currentChatId: number | null;
}

interface NotificationData {
  shouldNotify: boolean;
  recipientSocketIds?: string[];
}

@Injectable()
export class ChatGatewayService {
  private readonly MESSAGE_LIMIT = 20;

  constructor(
    private readonly chatService: ChatService,
    private readonly messageService: MessageService,
  ) {}

  private readonly logger = new Logger(ChatGatewayService.name);

  // --- User Session ---
  private usersSessions = new Map<number, Set<UserSession>>();

  public getUserSession(userId: number) {
    return this.usersSessions.get(userId);
  }

  public getOnlineUsers() {
    return Array.from(this.usersSessions.keys()).map((userId) => ({ userId }));
  }

  public setUserOnline(userId: number, socketId: string) {
    if (!this.usersSessions.has(userId)) {
      this.usersSessions.set(userId, new Set());
    }

    const sessions = this.usersSessions.get(userId);
    if (sessions) {
      sessions.add({ socketId, currentChatId: null });
    }

    this.logger.log(`User ${userId} connected on socket ${socketId}`);
  }

  public clearSessionBySocket(socketId: string) {
    for (const [userId, sessions] of this.usersSessions.entries()) {
      for (const session of sessions) {
        if (session.socketId === socketId) {
          sessions.delete(session);
          this.logger.log(`Removed socket ${socketId} for user ${userId}`);

          if (sessions.size === 0) {
            this.usersSessions.delete(userId);
          }
          return;
        }
      }
    }
  }

  // --- Chat Room ---
  private async joinChatRoom(chatId: number, userId: number, client: Socket) {
    const userSessions = this.usersSessions.get(userId);

    if (!userSessions) {
      return;
    }

    const session = Array.from(userSessions).find(
      (session) => session.socketId === client.id,
    );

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
    const userSessions = this.usersSessions.get(userId);
    const session = Array.from(userSessions || []).find(
      (session) => session.socketId === client.id,
    );

    if (session?.currentChatId && session.currentChatId !== chatId) {
      await client.leave(`chat_${session.currentChatId}`);
      session.currentChatId = null;

      this.logger.log(`User ${userId} left chat ${session.currentChatId}`);
    }
  }

  // --- Chat Events ---
  public async processJoinChat(chatId: number, userId: number, client: Socket) {
    await this.chatService.getChatWithUsersById(chatId, userId);

    await this.leavePreviousChatRoom(chatId, userId, client);

    const [messages, total] =
      await this.messageService.getChatMessagesPaginated(
        chatId,
        0,
        this.MESSAGE_LIMIT,
      );

    const messageResponse = this.convertToMessageResponse(messages);

    await this.joinChatRoom(chatId, userId, client);

    return {
      chatId,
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
      chatId,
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

    const { shouldNotify, recipientSocketIds } = this.getNotificationData(
      chat,
      userId,
      chatId,
    );

    return {
      message: messageResponse,
      shouldNotify,
      recipientSocketIds,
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

  // --- Notification ---
  private getNotificationData(
    chat: Chat,
    senderId: number,
    chatId: number,
  ): NotificationData {
    const targetUser = chat.users.find((u) => u.id !== senderId);
    if (!targetUser) {
      return { shouldNotify: false };
    }

    const userSessions = this.usersSessions.get(targetUser.id);

    if (!userSessions) {
      return { shouldNotify: false };
    }

    const recipientSockets = Array.from(userSessions)
      .filter((session) => session.currentChatId !== chatId)
      .map((session) => session.socketId);

    if (recipientSockets.length === 0) {
      return { shouldNotify: false };
    }

    return { shouldNotify: true, recipientSocketIds: recipientSockets };
  }

  // --- Utils ---
  private convertToMessageResponse(
    messages: Message | Message[],
  ): MessageResponseDto | MessageResponseDto[] {
    return plainToInstance(MessageResponseDto, messages, {
      excludeExtraneousValues: true,
    });
  }
}
