import { AbstractService } from 'src/common/services/abstract.service';
import { Injectable } from '@nestjs/common';

import { CardSetRepository } from '../repositories/card-set.repository';
import { CardSet } from 'src/database/entities/cards/card_set.entity';

@Injectable()
export class CardSetService extends AbstractService<
  CardSet,
  CardSetRepository
> {
  constructor(cardSetRepository: CardSetRepository) {
    super(cardSetRepository);
  }
}
