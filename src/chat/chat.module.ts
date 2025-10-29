import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Chat } from 'src/database/entities/chats/chat.entity';
import { Message } from 'src/database/entities/chats/message.entity';
import { ChatController } from './controllers/chat.controller';
import { ChatService } from './services/chat.service';
import { ChatRepository } from './repositories/chat.repository';
import { UserModule } from 'src/user/user.module';
import { MessageController } from './controllers/message.controller';
import { MessageService } from './services/message.service';
import { MessageRepository } from './repositories/message.repository';
import { AuthModule } from 'src/user/auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([Chat, Message]), UserModule, AuthModule],
  controllers: [ChatController, MessageController],
  providers: [ChatService, ChatRepository, MessageService, MessageRepository],
  exports: [],
})
export class ChatModule {}
