import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AbstractRepository } from 'src/common/repositories/abstract.repository';
import { UserCard } from 'src/database/entities/users/user_card.entity';

@Injectable()
export class UserCardRepository extends AbstractRepository<UserCard> {
  constructor(
    @InjectRepository(UserCard)
    repository: Repository<UserCard>,
  ) {
    super(repository);
  }

  public async getUsersCardsPaginated(
    userId: number,
    skip: number,
    take: number,
  ): Promise<[UserCard[], number]> {
    return this.repository.findAndCount({
      where: { user: { id: userId } },
      relations: ['card'],
      skip,
      take,
    });
  }

  public async getUsersCards(id: number): Promise<UserCard[]> {
    return this.findAll({ user: { id } }, ['card']);
  }

  public async getUserCard(
    userId: number,
    cardId: number,
  ): Promise<UserCard | null> {
    return this.findOne(
      {
        user: { id: userId },
        card: { id: cardId },
      },
      ['card'],
    );
  }

  public async getUserCardWithAuction(
    userId: number,
    userCardId: number,
  ): Promise<UserCard | null> {
    return this.findOne(
      {
        user: { id: userId },
        id: userCardId,
      },
      ['card', 'auction'],
    );
  }
}
