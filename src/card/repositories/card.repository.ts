import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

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
}
