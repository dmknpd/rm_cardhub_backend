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

@Injectable()
export class UserCardService extends AbstractService<
  UserCard,
  UserCardRepository
> {
  constructor(
    userCardRepository: UserCardRepository,
    private userService: UserService,
    private cardService: CardService,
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

    const userCard = this.create({
      user,
      card,
      obtained_at: new Date(),
    });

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

  async removeUserCard(userId: number, cardId: number): Promise<void> {
    const userCard = await this.getByUserAndCard(userId, cardId);

    await this.deleteById(userCard.id);
  }

  public async getByUserAndCard(
    userId: number,
    cardId: number,
  ): Promise<UserCard> {
    const userCard = await this.repository.findByUserAndCard(userId, cardId);

    if (!userCard) {
      throw new NotFoundException('User card not found');
    }

    return userCard;
  }

  public async getByUserCardIdWithAuction(
    userId: number,
    cardId: number,
  ): Promise<UserCard> {
    const userCard = await this.repository.findByUserCardIdWithAuction(
      userId,
      cardId,
    );

    if (!userCard) {
      throw new NotFoundException('User card not found');
    }

    return userCard;
  }

  public async userHasCard(userId: number, cardId: number): Promise<boolean> {
    return this.repository.existsByUserAndCard(userId, cardId);
  }
}
