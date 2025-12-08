import { Injectable } from '@nestjs/common';

import { EventEmitter2 } from '@nestjs/event-emitter';

export const NEW_MESSAGE_EVENT = 'chat.new.message';
export const USER_LAST_VISIT_UPDATED_EVENT = 'user.last.visit.updated';

@Injectable()
export class GatewayEmitterService {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  public emitNewMessage(userId: number, chatId: number, messageId: number) {
    this.eventEmitter.emit(NEW_MESSAGE_EVENT, { userId, chatId, messageId });
  }

  public emitUserLastVisitUpdated(socketId: string) {
    this.eventEmitter.emit(USER_LAST_VISIT_UPDATED_EVENT, socketId);
  }
}
