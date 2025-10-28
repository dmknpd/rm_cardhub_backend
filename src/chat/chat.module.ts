import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { Chat } from 'src/database/entities/chats/chat.entity';
import { Message } from 'src/database/entities/chats/message.entity';
import { ChatController } from './controllers/chat.controller';
import { ChatService } from './services/chat.service';
import { ChatRepository } from './repositories/chat.repository';
import { UserModule } from 'src/user/user.module';

@Module({
  imports: [TypeOrmModule.forFeature([Chat, Message]), UserModule],
  controllers: [ChatController],
  providers: [ChatService, ChatRepository],
  exports: [],
})
export class ChatModule {}
