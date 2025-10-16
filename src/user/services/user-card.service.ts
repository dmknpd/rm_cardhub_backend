import { Injectable } from '@nestjs/common';

import { AbstractService } from 'src/common/services/abstract.service';
import { UserCard } from 'src/database/entities/users/user_card.entity';
import { UserCardRepository } from '../repositories/user-card.repository';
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

  public async addCardToUser(userId: number, cardId: number) {
    const user = await this.userService.getById(userId);
    const card = await this.cardService.getById(cardId);

    const userCard = this.create({
      user,
      card,
      obtained_at: new Date(),
    });
    return userCard;
  }
}
