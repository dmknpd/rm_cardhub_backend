import { ConfigService } from '@nestjs/config';
import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { config } from 'dotenv';
import { Server } from 'socket.io';
import { MessageService } from '../services/message.service';
import { ChatService } from '../services/chat.service';
import { Logger, UseGuards } from '@nestjs/common';
import { WsJwtGuard } from 'src/common/guards/ws-auth.guard';
import { WsCurrentUser } from 'src/common/decorators/ws-current-user.decorator';
import {
  CreateMessageDto,
  DeleteMessageDto,
  LoadMoreMessagesDto,
  UpdateMessageDto,
} from '../dto/message.dto';
import { JoinChatDto } from '../dto/chat.dto';

config();
const configService = new ConfigService();

@WebSocketGateway({
  cors: {
    origin: configService.getOrThrow<string>('FRONTEND_URL'),
    credentials: true,
  },
  namespace: '/chat',
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(ChatGateway.name);
  private readonly MESSAGE_LIMIT = 20;

  @WebSocketServer()
  server: Server;

  constructor(
    private readonly chatService: ChatService,
    private readonly messageService: MessageService,
  ) {}

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  //TODO: WsException handle
  //TODO: onlineUser

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('joinChat')
  public async handleJoinChat(
    @MessageBody() data: JoinChatDto,
    @WsCurrentUser('userId') userId: number,
    @ConnectedSocket() client: Socket,
  ) {
    const { chatId } = data;

    try {
      await this.chatService.getChatWithUsersById(chatId, userId);

      const [messages, total] =
        await this.messageService.getChatMessagesPaginated(
          chatId,
          0,
          this.MESSAGE_LIMIT,
        );

      await client.join(`chat_${chatId}`);

      client.emit('joinChat', {
        chatId,
        messages,
        total,
        hasMore: total > this.MESSAGE_LIMIT,
      });

      this.logger.log(`User ${userId} joined chat ${chatId}`);
    } catch (error) {
      //TODO: add Custom WsException
      return {
        message: error.message,
      };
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
      await this.chatService.getChatWithUsersById(chatId, userId);

      const [messages, total] =
        await this.messageService.getChatMessagesPaginated(
          chatId,
          skip,
          this.MESSAGE_LIMIT,
        );

      client.emit('loadMoreMessages', {
        chatId,
        messages,
        total,
        hasMore: skip + messages.length < total,
      });

      this.logger.log(
        `User ${userId} loaded more messages for chat ${chatId}, skip: ${skip}`,
      );
    } catch (error) {
      //TODO: add Custom WsException
      return {
        message: error.message,
      };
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
      const message = await this.messageService.createMessage(
        chatId,
        userId,
        content,
      );

      this.server.to(`chat_${chatId}`).emit('newMessage', {
        chatId,
        message,
      });

      this.logger.log(`User ${userId} sent message to chat ${chatId}`);
    } catch (error) {
      //TODO: add Custom WsException
      return {
        message: error.message,
      };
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
      const updatedMessage = await this.messageService.updateMessage(
        messageId,
        userId,
        content,
      );

      this.server.to(`chat_${chatId}`).emit('messageUpdated', {
        chatId,
        message: updatedMessage,
      });

      this.logger.log(
        `User ${userId} update message ${messageId} in chat ${chatId}`,
      );
    } catch (error) {
      //TODO: add Custom WsException
      return {
        message: error.message,
      };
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
      await this.messageService.deleteUserMessage(messageId, userId);

      this.server.to(`chat_${chatId}`).emit('messageDeleted', {
        chatId,
        messageId,
      });
    } catch (error) {
      //TODO: add Custom WsException
      return {
        message: error.message,
      };
    }
  }
}
