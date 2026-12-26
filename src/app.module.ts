import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { ConfigModule } from '@nestjs/config';
import { CommonModule } from './common/common.module';
import { UserModule } from './user/user.module';
import { AuthModule } from './user/auth/auth.module';
import { CardModule } from './card/card.module';
import { AuctionModule } from './auction/auction.module';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ScheduleModule } from '@nestjs/schedule';
import { TransactionModule } from './transaction/transaction.module';
import { ChatModule } from './chat/chat.module';
import { WebsocketModule } from './websocket/websocket.module';
import { NotificationModule } from './websocket/notification/notification.module';
import { AiModule } from './ai/ai.module';
import { MailModule } from './mail/mail.module';
import { HealthController } from './health/health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    EventEmitterModule.forRoot(),
    DatabaseModule,
    CommonModule,
    UserModule,
    AuthModule,
    CardModule,
    AuctionModule,
    TransactionModule,
    ChatModule,
    NotificationModule,
    WebsocketModule,
    MailModule,
    AiModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
