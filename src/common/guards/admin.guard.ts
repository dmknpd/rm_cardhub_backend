import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { AuthRequest } from '../types/auth-request';

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    const userRole = request.user.role;

    if (userRole !== 'admin') {
      throw new ForbiddenException('Access denied');
    }

    return true;
  }
}
