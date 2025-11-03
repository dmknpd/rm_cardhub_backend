import { Injectable } from '@nestjs/common';

import { EventEmitter2 } from '@nestjs/event-emitter';

export const CARD_ACQUIRED_EVENT = 'card.acquired';
export const CARD_REMOVED_EVENT = 'card.removed';
export const CARD_OWNER_CHANGED_EVENT = 'card.owner.changed';

@Injectable()
export class CardEmitterService {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  emitCardAcquired(cardId: number, userId: number) {
    this.eventEmitter.emit(CARD_ACQUIRED_EVENT, { cardId, userId });
  }

  emitCardRemoved(cardId: number, userId: number) {
    this.eventEmitter.emit(CARD_REMOVED_EVENT, { cardId, userId });
  }

  public emitCardOwnerChangedEvent(
    cardId: number,
    oldOwnerId: number,
    newOwnerId: number,
  ) {
    this.eventEmitter.emit(CARD_OWNER_CHANGED_EVENT, {
      cardId,
      oldOwnerId,
      newOwnerId,
    });
  }
}
