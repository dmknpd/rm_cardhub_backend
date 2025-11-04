import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  WsException,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, UseFilters, UsePipes } from '@nestjs/common';
import { WsAllExceptionsFilter } from 'src/common/filters/ws-all-exception.filter';
import { GlobalValidationPipe } from 'src/common/pipes/global-validation.pipe';
import { UserSessionService } from '../service/users-session.service';
import { config } from 'dotenv';
import { ConfigService } from '@nestjs/config';
import { WsAuthService } from 'src/user/auth/services/ws-auth.service';

config();
const configService = new ConfigService();

@WebSocketGateway({
  cors: {
    origin: configService.getOrThrow<string>('FRONTEND_URL'),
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

  constructor(
    private readonly userSessionService: UserSessionService,
    private readonly wsAuthService: WsAuthService,
  ) {}

  public async handleConnection(@ConnectedSocket() client: Socket) {
    this.logger.log(`Notification client connected: ${client.id}`);

    try {
      const { userId } = await this.wsAuthService.authenticateSocket(client);
      this.userSessionService.setUserOnline(userId, client.id);

      const onlineUsers = this.userSessionService.getOnlineUsers();
      this.server.emit('onlineUsers', onlineUsers);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to set user online';
      throw new WsException(message);
    }
  }

  public async handleDisconnect(@ConnectedSocket() client: Socket) {
    await this.userSessionService.clearSessionBySocket(client.id);

    const onlineUsers = this.userSessionService.getOnlineUsers();
    this.server.emit('onlineUsers', onlineUsers);

    this.logger.log(`Notification client disconnected: ${client.id}`);
  }

  public sendNotification<T>(socketIds: string[], event: string, payload: T) {
    if (!socketIds || socketIds.length === 0) return;

    this.server.to(socketIds).emit(event, payload);
  }
}
