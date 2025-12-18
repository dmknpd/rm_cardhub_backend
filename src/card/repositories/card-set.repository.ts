import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AbstractRepository } from 'src/common/repositories/abstract.repository';
import { CardSet } from 'src/database/entities/cards/card_set.entity';

@Injectable()
export class CardSetRepository extends AbstractRepository<CardSet> {
  constructor(
    @InjectRepository(CardSet)
    repository: Repository<CardSet>,
  ) {
    super(repository);
  }

  public async findCardSetsByCardId(cardId: number): Promise<CardSet[]> {
    return this.repository
      .createQueryBuilder('cardSet')
      .innerJoin('cardSet.cards', 'filterCard', 'filterCard.id = :cardId', {
        cardId,
      })
      .leftJoinAndSelect('cardSet.cards', 'cards')
      .getMany();
  }
}
