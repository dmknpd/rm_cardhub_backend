import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { USER_LAST_VISIT_UPDATED_EVENT } from './gateway-emitter.service';
import { UserService } from 'src/user/services/user.service';
import { UserSessionService } from '../services/users-session.service';

@Injectable()
export class GatewayListenerService {
  private readonly logger = new Logger(GatewayListenerService.name);

  constructor(
    private readonly userService: UserService,
    private readonly userSessionService: UserSessionService,
  ) {}

  @OnEvent(USER_LAST_VISIT_UPDATED_EVENT)
  public async handleUserLastVisitUpdated(socketId: string) {
    const userId = this.userSessionService.getUserIdBySocket(socketId);

    if (!userId) return;

    await this.userService.updateLastVisit(userId);
    this.logger.log(`User ${userId} last visit updated`);
  }
}
