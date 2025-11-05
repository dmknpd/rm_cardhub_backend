import { Module } from '@nestjs/common';

import { ChatModule } from 'src/chat/chat.module';
import { ChatRoomService } from './services/chat-room.service';
import { UserSessionService } from './services/users-session.service';
import { AppGateway } from './gateway/app.gateway';
import { AuthModule } from 'src/user/auth/auth.module';
import { GatewayEmitterService } from './events/gateway-emitter.service';
import { GatewayListenerService } from './events/gateway-listener.service';
import { UserModule } from 'src/user/user.module';

@Module({
  imports: [ChatModule, AuthModule, UserModule],
  controllers: [],
  providers: [
    AppGateway,
    UserSessionService,
    ChatRoomService,
    GatewayEmitterService,
    GatewayListenerService,
  ],
  exports: [AppGateway, UserSessionService],
})
export class WebsocketModule {}
