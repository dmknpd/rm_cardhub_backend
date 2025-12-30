import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { AbstractService } from 'src/common/services/abstract.service';
import { UserCard } from 'src/database/entities/users/user_card.entity';
import { UserCardRepository } from '../../card/repositories/user-card.repository';
import { CardService } from '../../card/services/card.service';
import { UserService } from 'src/user/services/user.service';
import { EntityManager } from 'typeorm';
import { CardEmitterService } from '../events/card-emitter.service';
import { Card } from 'src/database/entities/cards/card.entity';
import { UserCardsStats } from '../types/user-card-stats.type';

@Injectable()
export class UserCardService extends AbstractService<
  UserCard,
  UserCardRepository
> {
  constructor(
    userCardRepository: UserCardRepository,
    private readonly userService: UserService,
    private readonly cardService: CardService,
    private readonly cardEmitter: CardEmitterService,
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

    setImmediate(() => {
      this.cardEmitter.emitCardAcquired(cardId, userId);
    });

    return userCard;
  }

  public async getUserCardsPaginated(
    userId: number,
    skip: number,
    take: number,
    search?: string,
    sort?: keyof UserCard | keyof Card,
    order?: 'ASC' | 'DESC',
    filters?: string,
  ): Promise<[UserCard[], number]> {
    await this.userService.getById(userId);

    return this.repository.findUsersCardsPaginated(
      userId,
      skip,
      take,
      search,
      sort,
      order,
      filters,
    );
  }

  async removeUserCard(userId: number, userCardId: number): Promise<void> {
    const userCard = await this.getUserCardWithCard(userId, userCardId);

    await this.deleteById(userCard.id);

    setImmediate(() => {
      this.cardEmitter.emitCardRemoved(userCard.card.id, userId);
    });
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

  public async getByUserAndCardWithCard(
    userId: number,
    cardId: number,
  ): Promise<UserCard> {
    const existing = await this.repository.findByUserAndCardWithCard(
      userId,
      cardId,
    );

    if (!existing) {
      throw new NotFoundException(`User Card not found`);
    }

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
    userCardId: number,
    newOwnerId: number,
  ): Promise<boolean> {
    const updatedUserCard =
      await this.repository.updateUserCardOwnerWithManager(
        manager,
        userCardId,
        newOwnerId,
      );

    return updatedUserCard;
  }

  public async getUserCardsIds(userId: number): Promise<number[]> {
    const userCardsIds = await this.repository.findUserCardsIds(userId);

    return userCardsIds.map((userCard) => userCard.card.id);
  }

  public async getUserCardsStats(userId: number): Promise<UserCardsStats> {
    await this.userService.getById(userId);

    const rawStats = await this.repository.findUserCardsStats(userId);

    const stats = {
      total: 0,
      byRarity: {
        common: 0,
        rare: 0,
        epic: 0,
        legendary: 0,
      },
    };

    for (const row of rawStats) {
      const count = Number(row.count);
      stats.byRarity[row.rarity] = count;
      stats.total += count;
    }

    return stats;
  }
}
