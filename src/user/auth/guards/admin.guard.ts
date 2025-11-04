import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { AuthRequest } from '../../../common/types/auth-request';
import { UserRole } from 'src/database/entities/users/user.entity';

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    const userRole = request.user.role;

    if (userRole !== UserRole.ADMIN) {
      throw new ForbiddenException('Access denied');
    }

    return true;
  }
}
