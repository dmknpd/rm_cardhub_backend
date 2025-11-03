import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

import { CARD_OWNER_CHANGED_EVENT } from './card-emitter.service';
import { CardService } from '../services/card.service';
import { UserService } from 'src/user/services/user.service';

@Injectable()
export class CardListenerService {
  constructor(
    private readonly cardService: CardService,
    private readonly userService: UserService,
  ) {}

  @OnEvent(CARD_OWNER_CHANGED_EVENT)
  async handleCardOwnerChanged(
    cardId: number,
    oldOwnerId: number,
    newOwnerId: number,
  ) {
    const card = await this.cardService.getById(cardId);
    const cardRatingValue = this.cardService.getCardRatingValue(card.rarity);

    await this.userService.decrementRating(oldOwnerId, cardRatingValue);
    await this.userService.incrementRating(newOwnerId, cardRatingValue);

    console.log(
      `User rating updated: -${cardRatingValue} for user ${oldOwnerId}, +${cardRatingValue} for user ${newOwnerId}`,
    );
  }
}
