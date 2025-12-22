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
}
