import { Module } from '@nestjs/common';
import { NotificationGateway } from './gateway/notification.gateway';
import { NotificationService } from './service/notification.service';
import { UserSessionService } from './service/users-session.service';
import { UserModule } from 'src/user/user.module';
import { AuthModule } from 'src/user/auth/auth.module';
import { CardModule } from 'src/card/card.module';

@Module({
  imports: [UserModule, AuthModule, CardModule],
  providers: [NotificationGateway, NotificationService, UserSessionService],
  exports: [NotificationService, UserSessionService],
})
export class NotificationModule {}
