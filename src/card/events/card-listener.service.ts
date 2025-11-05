import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import {
  CARD_ACQUIRED_EVENT,
  CARD_OWNER_CHANGED_EVENT,
  CARD_REMOVED_EVENT,
} from './card-emitter.service';
import { CardService } from '../services/card.service';
import { UserService } from 'src/user/services/user.service';
import { CardSetService } from '../services/card-set.service';

@Injectable()
export class CardListenerService {
  constructor(
    private readonly userService: UserService,
    private readonly cardService: CardService,
    private readonly cardSetService: CardSetService,
  ) {}

  private readonly logger = new Logger(CardListenerService.name);

  @OnEvent(CARD_ACQUIRED_EVENT)
  public async handleCardAcquired(payload: { cardId: number; userId: number }) {
    const { cardId, userId } = payload;

    try {
      await this.updateUserRatingAndSets(userId, cardId, 'increment');
    } catch (error) {
      this.logger.error(
        `Failed to process CARD_ACQUIRED_EVENT for user ${userId}, card ${cardId}`,
        error,
      );
    }
  }

  @OnEvent(CARD_REMOVED_EVENT)
  public async handleCardRemoved(payload: { cardId: number; userId: number }) {
    const { cardId, userId } = payload;

    try {
      await this.updateUserRatingAndSets(userId, cardId, 'decrement');
    } catch (error) {
      this.logger.error(
        `Failed to process CARD_REMOVED_EVENT for user ${userId}, card ${cardId}`,
        error,
      );
    }
  }

  @OnEvent(CARD_OWNER_CHANGED_EVENT)
  public async handleCardOwnerChanged(payload: {
    cardId: number;
    oldOwnerId: number;
    newOwnerId: number;
  }) {
    const { cardId, oldOwnerId, newOwnerId } = payload;

    try {
      await Promise.all([
        this.updateUserRatingAndSets(oldOwnerId, cardId, 'decrement'),
        this.updateUserRatingAndSets(newOwnerId, cardId, 'increment'),
      ]);
    } catch (error) {
      this.logger.error(
        `Failed to process CARD_OWNER_CHANGED_EVENT for card ${cardId}`,
        error,
      );
    }
  }

  private async updateUserRatingAndSets(
    userId: number,
    cardId: number,
    action: 'increment' | 'decrement',
  ) {
    const card = await this.cardService.getById(cardId);
    const ratingValue = this.cardService.getCardRatingValue(card.rarity);

    if (action === 'increment') {
      await Promise.all([
        this.userService.incrementRating(userId, ratingValue),
        this.cardSetService.handleCompletedCardSets(userId, cardId),
      ]);
    } else {
      await Promise.all([
        this.userService.decrementRating(userId, ratingValue),
        this.cardSetService.handleRemovedCardFromSet(userId, cardId),
      ]);
    }

    this.logger.log(
      `User ${userId} rating ${action} by ${ratingValue} for card ${cardId} and card sets recalculated`,
    );
  }
}
