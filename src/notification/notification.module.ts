import { Module } from '@nestjs/common';
import { NotificationGateway } from './gateway/notification.gateway';
import { NotificationService } from './service/notification.service';
import { UserSessionService } from './service/users-session.service';
import { UserModule } from 'src/user/user.module';
import { AuthModule } from 'src/user/auth/auth.module';
import { CardModule } from 'src/card/card.module';
import { NotificationListenerService } from './events/notification-listener.service';
import { ChatModule } from 'src/chat/chat.module';

@Module({
  imports: [UserModule, AuthModule, CardModule, ChatModule],
  providers: [
    NotificationGateway,
    NotificationService,
    UserSessionService,
    NotificationListenerService,
  ],
  exports: [NotificationService, UserSessionService],
})
export class NotificationModule {}
