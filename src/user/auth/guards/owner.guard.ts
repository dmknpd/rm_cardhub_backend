import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { AuthRequest } from 'src/common/types/auth-request';

@Injectable()
export class OwnerGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    const currentUser = request.user;
    const userIdFromParams = +request.params.id;

    if (!currentUser || !userIdFromParams) return false;

    return currentUser.userId === userIdFromParams;
  }
}
