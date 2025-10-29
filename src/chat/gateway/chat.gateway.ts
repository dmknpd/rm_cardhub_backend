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

interface JoinChatDto {
  chatId: number;
}

interface LoadMoreMessagesDto {
  chatId: number;
  skip: number;
}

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
  async handleJoinChat(
    @MessageBody() data: JoinChatDto,
    @ConnectedSocket() client: Socket,
    @WsCurrentUser('userId') userId: number,
  ) {
    try {
      const { chatId } = data;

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
        event: 'error',
        data: { message: error.message },
      };
    }
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('loadMoreMessages')
  async handleLoadMoreMessages(
    @MessageBody() data: LoadMoreMessagesDto,
    @ConnectedSocket() client: Socket,
    @WsCurrentUser('userId') userId: number,
  ) {
    try {
      const { chatId, skip } = data;

      await this.chatService.getChatWithUsersById(chatId, userId);

      const [messages, total] =
        await this.messageService.getChatMessagesPaginated(
          chatId,
          skip,
          this.MESSAGE_LIMIT,
        );

      await client.join(`chat_${chatId}`);

      client.emit('loadMoreMessages', {
        chatId,
        messages,
        total,
        hasMore: skip + messages.length < total,
      });

      this.logger.log(
        `User ${userId} loaded more messages for chat ${data.chatId}, skip: ${data.skip}`,
      );
    } catch (error) {
      //TODO: add Custom WsException
      return {
        event: 'error',
        data: { message: error.message },
      };
    }
  }
}
