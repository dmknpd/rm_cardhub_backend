import { Module } from '@nestjs/common';
import { NotificationService } from './services/notification.service';
import { UserModule } from 'src/user/user.module';
import { AuthModule } from 'src/user/auth/auth.module';
import { CardModule } from 'src/card/card.module';
import { NotificationListenerService } from './events/notification-listener.service';
import { ChatModule } from 'src/chat/chat.module';
import { WebsocketModule } from '../websocket.module';
import { AuctionModule } from 'src/auction/auction.module';
import { NotificationRepository } from './repositories/notification.repository';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Notification } from 'src/database/entities/notifications/notification.entity';
import { NotificationController } from './controllers/notification.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([Notification]),
    UserModule,
    AuthModule,
    CardModule,
    ChatModule,
    WebsocketModule,
    AuctionModule,
  ],
  controllers: [NotificationController],
  providers: [
    NotificationService,
    NotificationListenerService,
    NotificationRepository,
  ],
  exports: [NotificationService],
})
export class NotificationModule {}
