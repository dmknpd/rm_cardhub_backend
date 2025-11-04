import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  ConnectedSocket,
  WsException,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, UseFilters, UseGuards, UsePipes } from '@nestjs/common';
import { WsJwtGuard } from 'src/common/guards/ws-auth.guard';
import { WsCurrentUser } from 'src/common/decorators/ws-current-user.decorator';
import { WsAllExceptionsFilter } from 'src/common/filters/ws-all-exception.filter';
import { GlobalValidationPipe } from 'src/common/pipes/global-validation.pipe';
import { UserSessionService } from '../service/users-session.service';
import { config } from 'dotenv';
import { ConfigService } from '@nestjs/config';

config();
const configService = new ConfigService();

@WebSocketGateway({
  cors: {
    // origin: configService.getOrThrow<string>('FRONTEND_URL'),
    origin: '*',
    credentials: true,
  },
  namespace: '/notifications',
})
@UseFilters(WsAllExceptionsFilter)
@UsePipes(GlobalValidationPipe)
export class NotificationGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  private readonly logger = new Logger(NotificationGateway.name);

  @WebSocketServer()
  server: Server;

  constructor(private readonly userSessionService: UserSessionService) {}

  public handleConnection(@ConnectedSocket() client: Socket) {
    this.logger.log(`Notification client connected: ${client.id}`);
  }

  public async handleDisconnect(@ConnectedSocket() client: Socket) {
    await this.userSessionService.clearSessionBySocket(client.id);

    const onlineUsers = this.userSessionService.getOnlineUsers();
    this.server.emit('onlineUsers', onlineUsers);

    this.logger.log(`Notification client disconnected: ${client.id}`);
  }

  @UseGuards(WsJwtGuard)
  @SubscribeMessage('setOnline')
  public handleSetOnline(
    @WsCurrentUser('userId') userId: number,
    @ConnectedSocket() client: Socket,
  ) {
    try {
      this.userSessionService.setUserOnline(userId, client.id);

      const onlineUsers = this.userSessionService.getOnlineUsers();

      this.server.emit('onlineUsers', onlineUsers);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to set user online';
      throw new WsException(message);
    }
  }

  public sendNotification<T>(socketIds: string[], event: string, payload: T) {
    if (!socketIds || socketIds.length === 0) return;

    this.server.to(socketIds).emit(event, payload);
  }
}
