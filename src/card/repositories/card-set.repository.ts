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

  public async findOneByName(name: string): Promise<CardSet | null> {
    return this.findOne({ name });
  }
}
