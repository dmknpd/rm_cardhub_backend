import { AbstractService } from 'src/common/services/abstract.service';
import { Injectable } from '@nestjs/common';

import { CardSetRepository } from '../repositories/card-set.repository';
import { CardSet } from 'src/database/entities/cards/card_set.entity';
import { CreateCardSetDto } from '../dto/card-set.dto';
import { CardService } from './card.service';

@Injectable()
export class CardSetService extends AbstractService<
  CardSet,
  CardSetRepository
> {
  constructor(
    cardSetRepository: CardSetRepository,
    private cardService: CardService,
  ) {
    super(cardSetRepository, 'Card Set');
  }

  public async createCardSet(dto: CreateCardSetDto): Promise<CardSet> {
    const cards = await this.cardService.getCardsByIds(dto.cards);

    const cardSet = await this.create({
      name: dto.name,
      bonus_rating: dto.bonus_rating,
      cards,
    });

    return cardSet;
  }

  //TODO update
}
