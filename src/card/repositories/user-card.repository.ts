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

  public async findUsersCardsPaginated(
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

  public async findByUserAndCard(
    userId: number,
    cardId: number,
  ): Promise<UserCard | null> {
    return this.findOne(
      {
        user: { id: userId },
        card: { id: cardId },
      },
      ['card', 'card.location', 'card.episodes'],
    );
  }

  public async findUserCardWithActiveAuction(
    userId: number,
    userCardId: number,
  ): Promise<UserCard | null> {
    return this.repository
      .createQueryBuilder('userCard')
      .leftJoinAndSelect('userCard.card', 'card')
      .leftJoinAndSelect(
        'userCard.auctions',
        'auction',
        'auction.active = true',
      )
      .where('userCard.id = :userCardId', { userCardId })
      .andWhere('userCard.user_id = :userId', { userId })
      .getOne();
  }

  public async existsByUserAndCard(
    userId: number,
    cardId: number,
  ): Promise<boolean> {
    return this.isExists({ user: { id: userId }, card: { id: cardId } });
  }
}
