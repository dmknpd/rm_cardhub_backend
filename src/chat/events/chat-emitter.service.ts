import { Injectable } from '@nestjs/common';

import { EventEmitter2 } from '@nestjs/event-emitter';

export const NEW_MESSAGE_EVENT = 'chat.new.message';

@Injectable()
export class ChatEmitterService {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  public emitNewMessage(userId: number, chatId: number, messageId: number) {
    this.eventEmitter.emit(NEW_MESSAGE_EVENT, { userId, chatId, messageId });
  }
}
