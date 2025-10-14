import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { DecodedTokenData } from 'src/user/auth/types/jwt';
import { AuthRequest } from '../types/auth-request';

export const CurrentUser = createParamDecorator(
  (data: keyof DecodedTokenData | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<AuthRequest>();
    if (data) {
      return request.user[data];
    }
    return request.user;
  },
);
