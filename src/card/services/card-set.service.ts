import { AbstractService } from 'src/common/services/abstract.service';
import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { CardSetRepository } from '../repositories/card-set.repository';
import { CardSet } from 'src/database/entities/cards/card_set.entity';
import {
  CreateCardSetDto,
  UpdateCardSetDto,
} from '../dto/card-set/card-set.dto';
import { CardService } from './card.service';
import { AlreadyExistsException } from 'src/common/exceptions/already-exist.exception';
import { UserCardService } from './user-card.service';
import { UserService } from 'src/user/services/user.service';
import { EntityManager } from 'typeorm';
import { User } from 'src/database/entities/users/user.entity';

@Injectable()
export class CardSetService extends AbstractService<
  CardSet,
  CardSetRepository
> {
  constructor(
    cardSetRepository: CardSetRepository,
    private readonly cardService: CardService,
    private readonly userService: UserService,
    @Inject(forwardRef(() => UserCardService))
    private readonly userCardService: UserCardService,
  ) {
    super(cardSetRepository, 'Card Set');
  }

  public async createCardSet(dto: CreateCardSetDto): Promise<CardSet> {
    const { name, bonus_rating, cardsId } = dto;

    const existingCardSet = await this.isExists({ name });

    if (existingCardSet) {
      throw new AlreadyExistsException('Card Set', 'name');
    }

    const cards = await this.cardService.getCardsByIds(cardsId);

    const cardSet = await this.create({
      name,
      bonus_rating,
      cards,
    });

    return cardSet;
  }

  public async updateCardSet(
    id: number,
    dto: UpdateCardSetDto,
  ): Promise<CardSet> {
    const { name, bonus_rating, cardsId } = dto;

    const cardSet = await this.getById(id, ['cards']);

    if (name && name !== cardSet.name) {
      const existing = await this.isExists({ name });

      if (existing) {
        throw new AlreadyExistsException('Card Set', 'name');
      }
      cardSet.name = name;
    }

    if (cardsId) {
      const cards = await this.cardService.getCardsByIds(cardsId);
      cardSet.cards = cards;
    }

    if (bonus_rating !== undefined) {
      cardSet.bonus_rating = bonus_rating;
    }

    return this.repository.save(cardSet);
  }

  // --- Cards ---
  public async addCardToSet(
    cardSetId: number,
    cardId: number,
  ): Promise<CardSet> {
    const cardSet = await this.getCardSetWithCards(cardSetId);

    const newCard = await this.cardService.getById(cardId);

    const exists = cardSet.cards.some((card) => card.id === newCard.id);

    if (exists) {
      throw new BadRequestException('Card is already in this Card Set');
    }

    cardSet.cards.push(newCard);

    return this.repository.save(cardSet);
  }

  public async removeCardFromSet(
    cardSetId: number,
    cardId: number,
  ): Promise<CardSet> {
    const cardSet = await this.getCardSetWithCards(cardSetId);

    const cardExists = cardSet.cards.some((card) => card.id === cardId);

    if (!cardExists) {
      throw new NotFoundException(
        `Card with id ${cardId} not found in this Card Set`,
      );
    }
    cardSet.cards = cardSet.cards.filter((card) => card.id !== cardId);

    return this.repository.save(cardSet);
  }

  public async getCardSetWithCards(id: number): Promise<CardSet> {
    return this.getById(id, ['cards']);
  }

  public async getCardSetsByCardId(cardId: number): Promise<CardSet[]> {
    return this.repository.findCardSetsByCardId(cardId);
  }

  //--- Card Set Rating ---
  public async handleCompletedCardSets(
    userId: number,
    cardId: number,
  ): Promise<void> {
    await this.updateSetBonuses(userId, cardId, 'increment');
  }

  public async handleRemovedCardFromSet(
    userId: number,
    cardId: number,
  ): Promise<void> {
    await this.updateSetBonuses(userId, cardId, 'decrement');
  }

  public async handleCompletedCardSetsWithManager(
    manager: EntityManager,
    user: User,
    cardId: number,
  ): Promise<void> {
    await this.updateSetBonusesWithManager(manager, user, cardId, 'increment');
  }

  public async handleRemovedCardFromSetWithManager(
    manager: EntityManager,
    user: User,
    cardId: number,
  ): Promise<void> {
    await this.updateSetBonusesWithManager(manager, user, cardId, 'decrement');
  }

  // --- Check User Card Set ---
  public async getSetsCompletedWithCard(
    userId: number,
    cardId: number,
  ): Promise<CardSet[]> {
    const relevantCardSets = await this.getCardSetsByCardId(cardId);
    const completedSets: CardSet[] = [];

    for (const cardSet of relevantCardSets) {
      const isCompleted = await this.isCardSetCompleted(userId, cardSet);
      if (isCompleted) {
        completedSets.push(cardSet);
      }
    }

    return completedSets;
  }

  private async isCardSetCompleted(
    userId: number,
    cardSet: CardSet,
  ): Promise<boolean> {
    if (!cardSet.cards || cardSet.cards.length === 0) {
      return false;
    }

    const setCardIds = cardSet.cards.map((card) => card.id);

    const userCardIds = await this.userCardService.getUserCardsIds(userId);

    const hasAllCards = setCardIds.every((id) => userCardIds.includes(id));

    return hasAllCards;
  }

  private async updateSetBonuses(
    userId: number,
    cardId: number,
    action: 'increment' | 'decrement',
  ): Promise<void> {
    const sets = await this.getCardSetsByCardId(cardId);

    if (sets.length === 0) return;

    const userCardIds = await this.userCardService.getUserCardsIds(userId);

    for (const set of sets) {
      const setCardIds = set.cards.map((card) => card.id);

      if (action === 'increment') {
        const setWillBeCompleted = setCardIds.every(
          (id) => id === cardId || userCardIds.includes(id),
        );

        if (setWillBeCompleted) {
          await this.userService.incrementRating(userId, set.bonus_rating);
          console.log(
            `User ${userId} completed set "${set.name}" (+${set.bonus_rating} rating)`,
          );
        }
      } else if (action === 'decrement') {
        const setWasCompleted = setCardIds.every((id) =>
          userCardIds.includes(id),
        );
        const setWillBeCompleted = setCardIds
          .filter((id) => id !== cardId)
          .every((id) => userCardIds.includes(id));

        const setIsBroken = setWasCompleted && !setWillBeCompleted;

        if (setIsBroken) {
          await this.userService.decrementRating(userId, set.bonus_rating);
          console.log(
            `User ${userId} broke set "${set.name}" (-${set.bonus_rating} rating)`,
          );
        }
      }
    }
  }

  private async updateSetBonusesWithManager(
    manager: EntityManager,
    user: User,
    cardId: number,
    action: 'increment' | 'decrement',
  ): Promise<void> {
    const sets = await this.getCardSetsByCardId(cardId);

    if (sets.length === 0) return;

    const userCardIds = await this.userCardService.getUserCardsIds(user.id);

    for (const set of sets) {
      const setCardIds = set.cards.map((card) => card.id);

      if (action === 'increment') {
        const setWillBeCompleted = setCardIds.every(
          (id) => id === cardId || userCardIds.includes(id),
        );

        if (setWillBeCompleted) {
          await this.userService.incrementRatingWithManager(
            manager,
            user,
            set.bonus_rating,
          );
          console.log(
            `User ${user.id} completed set "${set.name}" (+${set.bonus_rating} rating)`,
          );
        }
      } else if (action === 'decrement') {
        const setWasCompleted = setCardIds.every((id) =>
          userCardIds.includes(id),
        );
        const setWillBeCompleted = setCardIds
          .filter((id) => id !== cardId)
          .every((id) => userCardIds.includes(id));

        const setIsBroken = setWasCompleted && !setWillBeCompleted;

        if (setIsBroken) {
          await this.userService.decrementRatingWithManager(
            manager,
            user,
            set.bonus_rating,
          );
          console.log(
            `User ${user.id} broke set "${set.name}" (-${set.bonus_rating} rating)`,
          );
        }
      }
    }
  }
}
