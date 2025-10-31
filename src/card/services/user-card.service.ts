import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { AbstractService } from 'src/common/services/abstract.service';
import { UserCard } from 'src/database/entities/users/user_card.entity';
import { UserCardRepository } from '../../card/repositories/user-card.repository';
import { CardService } from '../../card/services/card.service';
import { UserService } from 'src/user/services/user.service';
import { EntityManager } from 'typeorm';
import { User } from 'src/database/entities/users/user.entity';
import { CardSetService } from './card-set.service';
import { Card } from 'src/database/entities/cards/card.entity';

@Injectable()
export class UserCardService extends AbstractService<
  UserCard,
  UserCardRepository
> {
  constructor(
    userCardRepository: UserCardRepository,
    private userService: UserService,
    private cardService: CardService,
    @Inject(forwardRef(() => CardSetService))
    private cardSetService: CardSetService,
  ) {
    super(userCardRepository, 'User Card');
  }

  public async addCardToUser(
    userId: number,
    cardId: number,
  ): Promise<UserCard> {
    const user = await this.userService.getById(userId);
    const card = await this.cardService.getById(cardId);

    const existing = await this.userHasCard(userId, cardId);

    if (existing) {
      throw new BadRequestException('User already owns this card');
    }

    const userCard = await this.create({
      user,
      card,
      obtained_at: new Date(),
    });

    await this.addCardRatingToUser(userId, card);

    await this.cardSetService.handleCompletedCardSets(userId, card.id);

    return userCard;
  }

  public async getUserCardsPaginated(
    userId: number,
    skip: number,
    take: number,
  ): Promise<[UserCard[], number]> {
    await this.userService.getById(userId);

    const userCardsPaginated = await this.repository.findUsersCardsPaginated(
      userId,
      skip,
      take,
    );

    return userCardsPaginated;
  }

  async removeUserCard(userId: number, userCardId: number): Promise<void> {
    const userCard = await this.getUserCardWithCard(userId, userCardId);

    const { card } = userCard;

    await this.subtractCardRatingFromUser(userId, card);

    await this.cardSetService.handleRemovedCardFromSet(userId, card.id);

    await this.deleteById(userCard.id);
  }

  public async getUserCardWithCard(
    userId: number,
    userCardId: number,
  ): Promise<UserCard> {
    const userCard = await this.repository.findByIdWithCard(userCardId);

    if (!userCard) {
      throw new NotFoundException(
        `${this.entityName} with id ${userCardId} not found`,
      );
    }

    if (userCard.user.id !== userId) {
      throw new BadRequestException(
        `This ${this.entityName} does not belong to user ${userId}`,
      );
    }

    return userCard;
  }

  public async getCardWithActiveAuction(
    userId: number,
    userCardId: number,
  ): Promise<UserCard | null> {
    const userCardWithActiveAuction =
      await this.repository.findUserCardWithActiveAuction(userId, userCardId);

    if (!userCardWithActiveAuction) {
      throw new NotFoundException('User card not found');
    }

    if (userCardWithActiveAuction.auctions?.length) {
      throw new BadRequestException('This card is already on active auction.');
    }

    return userCardWithActiveAuction;
  }

  public async userHasCard(userId: number, cardId: number): Promise<boolean> {
    const existing = await this.repository.existsByUserAndCard(userId, cardId);

    return existing;
  }

  public async userHasCardWithManager(
    manager: EntityManager,
    userId: number,
    cardId: number,
  ): Promise<boolean> {
    const existing = await this.repository.existsByUserAndCardWithManager(
      manager,
      userId,
      cardId,
    );

    return existing;
  }

  // --- Change User Card Owner ---
  public async changeUserCardOwnerWithManager(
    manager: EntityManager,
    userCard: UserCard,
    newOwner: User,
  ): Promise<boolean> {
    const userCardId = userCard.id;
    const cardRarity = userCard.card.rarity;
    const oldOwner = userCard.user;
    const newOwnerId = newOwner.id;

    const updatedUserCard =
      await this.repository.updateUserCardOwnerWithManager(
        manager,
        userCardId,
        newOwnerId,
      );

    //Card Rating
    const cardRatingValue = this.cardService.getCardRatingValue(cardRarity);

    await this.userService.decrementRatingWithManager(
      manager,
      oldOwner,
      cardRatingValue,
    );
    await this.userService.incrementRatingWithManager(
      manager,
      newOwner,
      cardRatingValue,
    );

    //Card Set Rating
    await this.cardSetService.handleRemovedCardFromSetWithManager(
      manager,
      oldOwner,
      userCardId,
    );
    await this.cardSetService.handleCompletedCardSetsWithManager(
      manager,
      newOwner,
      userCardId,
    );

    return updatedUserCard;
  }

  public async getUserCardsIds(userId: number): Promise<number[]> {
    const userCardsIds = await this.repository.findUserCardsIds(userId);

    return userCardsIds.map((userCard) => userCard.card.id);
  }

  // --- Card Rating ---
  private async addCardRatingToUser(userId: number, card: Card) {
    const { rarity } = card;

    const cardRatingValue = this.cardService.getCardRatingValue(rarity);
    await this.userService.incrementRating(userId, cardRatingValue);
  }

  private async subtractCardRatingFromUser(userId: number, card: Card) {
    const { rarity } = card;

    const cardRatingValue = this.cardService.getCardRatingValue(rarity);
    await this.userService.decrementRating(userId, cardRatingValue);
  }
}
