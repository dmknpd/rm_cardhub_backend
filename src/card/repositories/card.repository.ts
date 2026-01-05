import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import { AbstractRepository } from 'src/common/repositories/abstract.repository';
import { Card } from 'src/database/entities/cards/card.entity';

@Injectable()
export class CardRepository extends AbstractRepository<Card> {
  constructor(
    @InjectRepository(Card)
    repository: Repository<Card>,
  ) {
    super(repository);
  }

  public async findCardsById(
    ids: Card['id'][],
    relations?: string[],
  ): Promise<Card[]> {
    return this.repository.find({
      where: { id: In(ids) },
      relations,
    });
  }

  public async findRandomCards(limit: number): Promise<Card[]> {
    return this.repository
      .createQueryBuilder('card')
      .orderBy('RANDOM()')
      .limit(limit)
      .getMany();
  }

  public async findNewestCards(limit: number): Promise<Card[]> {
    return this.repository
      .createQueryBuilder('card')
      .orderBy('card.created_at', 'DESC')
      .limit(limit)
      .getMany();
  }

  public async isCardTrackedByUser(
    cardId: number,
    userId: number,
  ): Promise<boolean> {
    const count = await this.repository
      .createQueryBuilder('card')
      .innerJoin('card.trackedByUsers', 'user', 'user.id = :userId', { userId })
      .where('card.id = :cardId', { cardId })
      .getCount();

    return count > 0;
  }

  public async addTrackedUser(cardId: number, userId: number): Promise<void> {
    await this.repository
      .createQueryBuilder()
      .relation(Card, 'trackedByUsers')
      .of(cardId)
      .add(userId);
  }

  public async removeTrackedUser(
    cardId: number,
    userId: number,
  ): Promise<void> {
    await this.repository
      .createQueryBuilder()
      .relation(Card, 'trackedByUsers')
      .of(cardId)
      .remove(userId);
  }
}
