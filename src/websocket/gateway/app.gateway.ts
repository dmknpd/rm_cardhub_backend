import { ConfigService } from '@nestjs/config';
import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  WsException,
} from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { config } from 'dotenv';
import { Server } from 'socket.io';
import { Logger, UseFilters, UseGuards, UsePipes } from '@nestjs/common';
import { WsJwtGuard } from 'src/user/auth/guards/ws-auth.guard';
import { WsCurrentUser } from 'src/common/decorators/ws-current-user.decorator';

import { WsAllExceptionsFilter } from 'src/common/filters/ws-all-exception.filter';
import { GlobalValidationPipe } from 'src/common/pipes/global-validation.pipe';

import { WsAuthService } from 'src/user/auth/services/ws-auth.service';
import { UserSessionService } from '../services/users-session.service';
import { ChatRoomService } from 'src/websocket/services/chat-room.service';

import { ChatDto } from 'src/chat/dto/chat.dto';
import {
  CreateMessageDto,
  DeleteMessageDto,
  LoadMoreMessagesDto,
  ReadMessagesDto,
  UpdateMessageDto,
} from 'src/chat/dto/message.dto';
import { GatewayEmitterService } from '../events/gateway-emitter.service';

config();
const configService = new ConfigService();

@WebSocketGateway({
  cors: {
    origin: configService.getOrThrow<string>('FRONTEND_URL'),
    credentials: true,
  },
  namespace: '/',
})
@UseFilters(WsAllExceptionsFilter)
@UsePipes(GlobalValidationPipe)
export class AppGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(AppGateway.name);

  @WebSocketServer()
  server: Server;

  constructor(
    private readonly chatRoomService: ChatRoomService,
    private readonly userSessionService: UserSessionService,
    private readonly wsAuthService: WsAuthService,
    private readonly gatewayEmitter: GatewayEmitterService,
  ) {}

  public async handleConnection(@ConnectedSocket() client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);

    try {
      const { userId } = await this.wsAuthService.authenticateSocket(client);
      this.userSessionService.addUserSocket(userId, client.id);

      const onlineUsers = this.userSessionService.getOnlineUsers();
      this.server.emit('onlineUsers', onlineUsers);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to set user online';

      this.logger.warn(
        `Connection rejected for client ${client.id}: ${message}`,
      );

      client.emit('exception', message);
      client.disconnect(true);
    }
  }

  public handleDisconnect(client: Socket) {
    this.userSessionService.clearSessionBySocket(client.id);
    this.gatewayEmitter.emitUserLastVisitUpdated(client.id);

    this.logger.log(`Client disconnected: ${client.id}`);
  }

  // --- Chat Room ---
  @UseGuards(WsJwtGuard)
  @SubscribeMessage('joinChat')
  public async handleJoinChat(
    @MessageBody() data: ChatDto,
    @WsCurrentUser('userId') userId: number,
    @ConnectedSocket() client: Socket,
  ) {
    const { chatId } = data;

    try {
      const result = await this.chatRoomService.processJoinChat(
        chatId,
        userId,
        client,
      );

      client.emit('joinChat', result);

      this.logger.log(`User ${userId} joined chat ${chatId}`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to join chat';
      throw new WsException(message);
    }
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('leaveChat')
  public async handleLeaveChat(
    @MessageBody() data: ChatDto,
    @WsCurrentUser('userId') userId: number,
    @ConnectedSocket() client: Socket,
  ) {
    const { chatId } = data;

    try {
      await this.chatRoomService.leaveChat(chatId, userId, client);

      this.logger.log(`User ${userId} left chat ${chatId}`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to join chat';
      throw new WsException(message);
    }
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('loadMoreMessages')
  public async handleLoadMoreMessages(
    @MessageBody() data: LoadMoreMessagesDto,
    @WsCurrentUser('userId') userId: number,
    @ConnectedSocket() client: Socket,
  ) {
    const { chatId, skip } = data;

    try {
      const result = await this.chatRoomService.processLoadMoreMessages(
        chatId,
        userId,
        skip,
      );

      client.emit('loadMoreMessages', result);

      this.logger.log(
        `User ${userId} loaded more messages for chat ${chatId}, skip: ${skip}`,
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to load more messages';
      throw new WsException(message);
    }
  }

  // --- Messages ---
  @UseGuards(WsJwtGuard)
  @SubscribeMessage('sendMessage')
  public async handleSendMessage(
    @MessageBody() data: CreateMessageDto,
    @WsCurrentUser('userId') userId: number,
  ) {
    const { chatId, content } = data;

    try {
      const { message, targetUserIds } =
        await this.chatRoomService.processSendMessages(chatId, userId, content);

      this.server.to(`chat_${chatId}`).emit('newMessage', { chatId, message });

      for (const targetUserId of targetUserIds) {
        this.gatewayEmitter.emitNewMessage(targetUserId, chatId, message.id);
      }
      this.logger.log(`User ${userId} sent message to chat ${chatId}`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to send message';
      throw new WsException(message);
    }
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('updateMessage')
  public async handleUpdateMessage(
    @MessageBody() data: UpdateMessageDto,
    @WsCurrentUser('userId') userId: number,
  ) {
    const { chatId, messageId, content } = data;

    try {
      const { message } = await this.chatRoomService.processUpdateMessage(
        messageId,
        userId,
        content,
      );

      this.server.to(`chat_${chatId}`).emit('messageUpdated', {
        chatId,
        message,
      });

      this.logger.log(
        `User ${userId} update message ${messageId} in chat ${chatId}`,
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to update message';
      throw new WsException(message);
    }
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('deleteMessage')
  public async handleDeleteMessage(
    @MessageBody() data: DeleteMessageDto,
    @WsCurrentUser('userId') userId: number,
  ) {
    const { chatId, messageId } = data;

    try {
      await this.chatRoomService.processDeleteMessage(messageId, userId);

      this.server.to(`chat_${chatId}`).emit('messageDeleted', {
        chatId,
        messageId,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to delete message';
      throw new WsException(message);
    }
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('deleteChat')
  public async handleDeleteChat(
    @MessageBody() data: ChatDto,
    @WsCurrentUser('userId') userId: number,
  ) {
    const { chatId } = data;

    try {
      const { userIds } = await this.chatRoomService.processDeleteChat(
        chatId,
        userId,
      );

      for (const targetUserId of userIds) {
        const socketIds =
          this.userSessionService.getSocketIdsForUser(targetUserId);
        if (socketIds.length > 0) {
          this.server.to(socketIds).emit('chatDeleted', { chatId });
        }
      }

      this.server.to(`chat_${chatId}`).emit('chatDeleted', {
        chatId,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to delete chat';
      throw new WsException(message);
    }
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('readMessages')
  public async handleReadMessages(
    @MessageBody() data: ReadMessagesDto,
    @WsCurrentUser('userId') userId: number,
  ) {
    const { chatId, lastSeenMessageId } = data;

    try {
      await this.chatRoomService.processReadMessages(
        chatId,
        userId,
        lastSeenMessageId,
      );

      this.server.to(`chat_${chatId}`).emit('messagesRead', {
        chatId,
        userId,
        lastSeenMessageId,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to read message';
      throw new WsException(message);
    }
  }

  // --- Notification ---
  public sendNotification<T>(socketIds: string[], event: string, payload: T) {
    if (!socketIds || socketIds.length === 0) return;

    this.server.to(socketIds).emit(event, payload);
  }
}
