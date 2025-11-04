import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Chat } from 'src/database/entities/chats/chat.entity';
import { Message } from 'src/database/entities/chats/message.entity';
import { ChatController } from './controllers/chat.controller';
import { ChatService } from './services/chat.service';
import { ChatRepository } from './repositories/chat.repository';
import { UserModule } from 'src/user/user.module';
import { MessageService } from './services/message.service';
import { MessageRepository } from './repositories/message.repository';
import { AuthModule } from 'src/user/auth/auth.module';
import { ChatGateway } from './gateway/chat.gateway';
import { ChatRoomService } from './services/chat-room.service';
import { NotificationModule } from 'src/notification/notification.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Chat, Message]),
    UserModule,
    AuthModule,
    NotificationModule,
  ],
  controllers: [ChatController],
  providers: [
    ChatService,
    ChatRepository,
    MessageService,
    MessageRepository,
    ChatGateway,
    ChatRoomService,
  ],
  exports: [],
})
export class ChatModule {}
