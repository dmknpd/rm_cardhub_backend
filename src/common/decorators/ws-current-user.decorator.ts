import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { DefaultEventsMap, Socket } from 'socket.io';
import { DecodedTokenData } from 'src/user/auth/types/jwt';
import { AuthRequest } from '../types/auth-request';

export const WsCurrentUser = createParamDecorator(
  (data: keyof DecodedTokenData | undefined, ctx: ExecutionContext) => {
    const client = ctx
      .switchToWs()
      .getClient<
        Socket<
          DefaultEventsMap,
          DefaultEventsMap,
          DefaultEventsMap,
          AuthRequest
        >
      >();

    const user = client.data.user;

    if (data) {
      return user[data];
    }
    return user;
  },
);
