import { Card, CardRarity } from 'src/database/entities/cards/card.entity';
import { CardRepository } from '../repositories/card.repository';
import { AbstractService } from 'src/common/services/abstract.service';
import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCardDto } from '../dto/card/card.dto';

@Injectable()
export class CardService extends AbstractService<Card, CardRepository> {
  constructor(cardRepository: CardRepository) {
    super(cardRepository, 'Card');
  }

  public async createCard(dto: CreateCardDto, userId: number) {
    const card = await this.create({
      ...dto,
      createdBy: { id: userId },
    });

    return card;
  }

  public async getCardsByIds(ids: Card['id'][]): Promise<Card[]> {
    const cards = await this.repository.findCardsById(ids);

    if (cards.length !== ids.length) {
      throw new NotFoundException('Some cards not found');
    }

    return cards;
  }

  public async getByIdWithDetails(id: number): Promise<Card> {
    return super.getByIdWithDetails(id, ['location', 'episodes']);
  }

  public getCardRatingValue(rarity: CardRarity): number {
    const ratingMap: Record<CardRarity, number> = {
      [CardRarity.COMMON]: 10,
      [CardRarity.RARE]: 20,
      [CardRarity.EPIC]: 50,
      [CardRarity.LEGENDARY]: 100,
    };
    return ratingMap[rarity];
  }
}
