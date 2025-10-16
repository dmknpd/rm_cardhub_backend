import { AbstractService } from 'src/common/services/abstract.service';
import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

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

    const existingCardSet = await this.getOneByName(name);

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
      const existing = await this.getOneByName(name);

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

  public async getOneByName(name: string): Promise<CardSet | null> {
    const cardSet = await this.repository.findOneByName(name);

    return cardSet;
  }

  // --- Cards ---
  public async addCardToSet(
    cardSetId: number,
    cardId: number,
  ): Promise<CardSet> {
    const cardSet = await this.getCardSetWithCards(cardSetId);

    const newCard = await this.cardService.getById(cardId);

    const exists = cardSet.cards.some((card) => card.id === newCard.id);

    if (exists) {
      throw new BadRequestException('Card is already in this Card Set');
    }

    cardSet.cards.push(newCard);

    return this.repository.save(cardSet);
  }

  public async removeCardFromSet(
    cardSetId: number,
    cardId: number,
  ): Promise<CardSet> {
    const cardSet = await this.getCardSetWithCards(cardSetId);

    const cardExists = cardSet.cards.some((card) => card.id === cardId);

    if (!cardExists) {
      throw new NotFoundException(
        `Card with id ${cardId} not found in this Card Set`,
      );
    }
    cardSet.cards = cardSet.cards.filter((card) => card.id !== cardId);

    return this.repository.save(cardSet);
  }

  public async getCardSetWithCards(id: number): Promise<CardSet> {
    return this.getById(id, ['cards']);
  }
}
