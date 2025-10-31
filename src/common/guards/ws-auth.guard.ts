import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { DefaultEventsMap, Socket } from 'socket.io';
import { WsException } from '@nestjs/websockets';

import { DecodedTokenData, JwtPayload } from 'src/user/auth/types/jwt';
import { AuthRequest } from '../types/auth-request';

@Injectable()
export class WsJwtGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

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
    const token = this.extractTokenFromHeader(client);

    if (!token) {
      throw new WsException('Unauthorized');
    }

    try {
      const secret = this.configService.getOrThrow<string>('JWT_ACCESS_SECRET');

      const payload: JwtPayload = await this.jwtService.verifyAsync(token, {
        secret,
      });

      const user: DecodedTokenData = {
        userId: payload.sub,
        role: payload.role,
      };

      client.data.user = user;

      return true;
    } catch {
      throw new WsException('Invalid or expired token');
    }
  }

  private extractTokenFromHeader(client: Socket): string | undefined {
    const authHeader = client.handshake.headers.authorization;

    if (!authHeader) {
      return undefined;
    }

    const [type, token] = authHeader.split(' ');
    return type === 'Bearer' ? token : undefined;
  }
}
