import { Injectable } from '@nestjs/common';

import { EventEmitter2 } from '@nestjs/event-emitter';

export const CARD_OWNER_CHANGED_EVENT = 'card.owner.changed';

@Injectable()
export class CardEmitterService {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  public emitCardOwnerChangedEvent(
    cardId: number,
    oldOwnerId: number,
    newOwnerId: number,
  ) {
    this.eventEmitter.emit(
      CARD_OWNER_CHANGED_EVENT,
      cardId,
      oldOwnerId,
      newOwnerId,
    );
  }
}
