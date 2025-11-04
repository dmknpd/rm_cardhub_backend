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
import { WsJwtGuard } from 'src/common/guards/ws-auth.guard';
import { WsCurrentUser } from 'src/common/decorators/ws-current-user.decorator';
import {
  CreateMessageDto,
  DeleteMessageDto,
  LoadMoreMessagesDto,
  UpdateMessageDto,
} from '../dto/message.dto';
import { JoinChatDto } from '../dto/chat.dto';
import { WsAllExceptionsFilter } from 'src/common/filters/ws-all-exception.filter';
import { GlobalValidationPipe } from 'src/common/pipes/global-validation.pipe';
import { ChatRoomService } from '../services/chat-room.service';
import { NotificationService } from '../../notification/service/notification.service';

config();
const configService = new ConfigService();

@WebSocketGateway({
  cors: {
    origin: configService.getOrThrow<string>('FRONTEND_URL'),
    credentials: true,
  },
  namespace: '/chat',
})
@UseFilters(WsAllExceptionsFilter)
@UsePipes(GlobalValidationPipe)
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(ChatGateway.name);

  @WebSocketServer()
  server: Server;

  constructor(
    private readonly chatRoomService: ChatRoomService,
    private readonly notificationService: NotificationService,
  ) {}

  public handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  public handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  // --- Chat Room ---
  @UseGuards(WsJwtGuard)
  @SubscribeMessage('joinChat')
  public async handleJoinChat(
    @MessageBody() data: JoinChatDto,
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
      const { message, shouldNotify, recipientSocketIds } =
        await this.chatRoomService.processSendMessages(chatId, userId, content);

      this.server.to(`chat_${chatId}`).emit('newMessage', { chatId, message });

      if (shouldNotify && recipientSocketIds?.length) {
        this.notificationService.notifyNewMessage(
          recipientSocketIds,
          chatId,
          message,
        );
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
}
