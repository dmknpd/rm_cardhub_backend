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

  public async findCompletedSetsByUserPaginated(
    userId: number,
    skip: number,
    take: number,
    search?: string,
    sort?: keyof CardSet,
    order: 'ASC' | 'DESC' = 'DESC',
  ): Promise<[CardSet[], number]> {
    const query = this.repository
      .createQueryBuilder('set')
      .where(
        `NOT EXISTS (
          SELECT 1
          FROM card_sets_cards csc
          WHERE csc.card_set_id = set.id
            AND NOT EXISTS (
              SELECT 1
              FROM users_cards uc
              WHERE uc.card_id = csc.card_id
                AND uc.user_id = :userId
            )
        )`,
        { userId },
      )
      .skip(skip)
      .take(take);

    /* -------- SEARCH -------- */
    if (search) {
      query.andWhere('LOWER(set.name) LIKE :search', {
        search: `%${search.toLowerCase()}%`,
      });
    }

    /* -------- SORT -------- */
    if (sort) {
      const column = this.resolveColumn(sort);
      query.orderBy(column, order);
    } else {
      query.orderBy('set.created_at', 'DESC');
    }

    return query.getManyAndCount();
  }

  private resolveColumn(field: string): string {
    const cardSetFields: Array<keyof CardSet> = [
      'name',
      'bonus_rating',
      'created_at',
    ];

    if (cardSetFields.includes(field as keyof CardSet)) {
      return `set.${field}`;
    }

    throw new Error(`Unsupported filter/sort field: ${field}`);
  }
}
