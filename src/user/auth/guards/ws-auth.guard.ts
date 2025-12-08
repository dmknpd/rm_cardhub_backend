import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { DefaultEventsMap, Socket } from 'socket.io';

import { AuthRequest } from '../../../common/types/auth-request';
import { WsAuthService } from '../services/ws-auth.service';

@Injectable()
export class WsJwtGuard implements CanActivate {
  constructor(private readonly wsAuthService: WsAuthService) {}

  public async canActivate(context: ExecutionContext): Promise<boolean> {
    const client = context
      .switchToWs()
      .getClient<
        Socket<
          DefaultEventsMap,
          DefaultEventsMap,
          DefaultEventsMap,
          AuthRequest
        >
      >();

    const user = await this.wsAuthService.authenticateSocket(client);

    client.data.user = user;

    return true;
  }
}
