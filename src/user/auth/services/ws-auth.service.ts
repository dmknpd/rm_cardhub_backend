import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { WsException } from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { DecodedTokenData, JwtPayload } from 'src/user/auth/types/jwt';
import { MySocket } from '../types/socket';

@Injectable()
export class WsAuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  public async authenticateSocket(client: Socket): Promise<DecodedTokenData> {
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

      return user;
    } catch {
      throw new WsException('Invalid or expired token');
    }
  }

  private extractTokenFromHeader(client: MySocket): string | undefined {
    return client.handshake.auth.token;
  }
}
