import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';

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
    search?: string,
  ): Promise<[UserCard[], number]> {
    const query = this.repository
      .createQueryBuilder('userCard')
      .leftJoinAndSelect('userCard.card', 'card')
      .where('userCard.user_id = :userId', { userId })
      .skip(skip)
      .take(take);

    if (search) {
      query.andWhere('LOWER(card.name) LIKE :search', {
        search: `%${search.toLowerCase()}%`,
      });
    }

    return query.getManyAndCount();
  }

  public async findByIdWithCard(userCardId: number): Promise<UserCard | null> {
    return this.findOne({ id: userCardId }, [
      'user',
      'card',
      'card.location',
      'card.episodes',
    ]);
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

  public async findByUserAndCardWithCard(
    userId: number,
    cardId: number,
  ): Promise<UserCard | null> {
    return this.findOne({ user: { id: userId }, card: { id: cardId } }, [
      'card',
    ]);
  }

  public async existsByUserAndCardWithManager(
    manager: EntityManager,
    userId: number,
    cardId: number,
  ): Promise<boolean> {
    return manager.exists(UserCard, {
      where: {
        user: { id: userId },
        card: { id: cardId },
      },
    });
  }

  public async updateUserCardOwnerWithManager(
    manager: EntityManager,
    userCardId: number,
    userId: number,
  ): Promise<boolean> {
    const result = await manager.update(
      UserCard,
      { id: userCardId },
      { user: { id: userId }, obtained_at: new Date() },
    );

    return (result.affected ?? 0) > 0;
  }

  public async findUserCardsIds(userId: number): Promise<UserCard[]> {
    return this.repository.find({
      where: { user: { id: userId } },
      relations: ['card'],
      select: { card: { id: true } },
    });
  }
}
