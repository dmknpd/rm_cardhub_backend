import { Injectable } from '@nestjs/common';

import { EventEmitter2 } from '@nestjs/event-emitter';

export const CARD_ACQUIRED_EVENT = 'card.acquired';
export const CARD_REMOVED_EVENT = 'card.removed';
export const CARD_OWNER_CHANGED_EVENT = 'card.owner.changed';

export const CARD_SET_COMPLETED_EVENT = 'card.set.completed';
export const CARD_SET_BROKEN_EVENT = 'card.set.broken';

@Injectable()
export class CardEmitterService {
  constructor(private readonly eventEmitter: EventEmitter2) {}

  // --- Card ---
  public emitCardAcquired(cardId: number, userId: number) {
    this.eventEmitter.emit(CARD_ACQUIRED_EVENT, { cardId, userId });
  }

  public emitCardRemoved(cardId: number, userId: number) {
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

  // --- Card Set ---
  public emitCardSetCompleted(userId: number, cardSetId: number) {
    this.eventEmitter.emit(CARD_SET_COMPLETED_EVENT, {
      userId,
      cardSetId,
    });
  }

  public emitCardSetBroken(userId: number, cardSetId: number) {
    this.eventEmitter.emit(CARD_SET_BROKEN_EVENT, {
      userId,
      cardSetId,
    });
  }
}
