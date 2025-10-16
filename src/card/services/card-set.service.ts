import { AbstractService } from 'src/common/services/abstract.service';
import { Injectable } from '@nestjs/common';

import { CardSetRepository } from '../repositories/card-set.repository';
import { CardSet } from 'src/database/entities/cards/card_set.entity';
import { CreateCardSetDto, UpdateCardSetDto } from '../dto/card-set.dto';
import { CardService } from './card.service';
import { AlreadyExistsException } from 'src/common/exceptions/already-exist.exception';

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
    const { name, bonus_rating, cardsId } = dto;

    const existingCardSet = await this.getOne({ name });

    if (existingCardSet) {
      throw new AlreadyExistsException('Card Set', 'name');
    }

    const cards = await this.cardService.getCardsByIds(cardsId);

    const cardSet = await this.create({
      name,
      bonus_rating,
      cards,
    });

    return cardSet;
  }

  public async updateCardSet(
    id: number,
    dto: UpdateCardSetDto,
  ): Promise<CardSet> {
    const { name, bonus_rating, cardsId } = dto;

    const cardSet = await this.getById(id, ['cards']);

    if (name && name !== cardSet.name) {
      const existing = await this.getOne({ name });

      if (existing) {
        throw new AlreadyExistsException('Card Set', 'name');
      }
      cardSet.name = name;
    }

    if (cardsId) {
      const cards = await this.cardService.getCardsByIds(cardsId);
      cardSet.cards = cards;
    }

    if (bonus_rating !== undefined) {
      cardSet.bonus_rating = bonus_rating;
    }

    return this.repository.save(cardSet);
  }

  public async getCardSetWithCards(id: number): Promise<CardSet> {
    return this.getById(id, ['cards']);
  }
}
