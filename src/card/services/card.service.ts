import { Card, CardRarity } from 'src/database/entities/cards/card.entity';
import { CardRepository } from '../repositories/card.repository';
import { AbstractService } from 'src/common/services/abstract.service';
import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCardDto } from '../dto/card/card.dto';
import { LocationService } from './locations.service';
import { EpisodeService } from './episode.service';

@Injectable()
export class CardService extends AbstractService<Card, CardRepository> {
  constructor(
    cardRepository: CardRepository,
    private readonly locationService: LocationService,
    private readonly episodeService: EpisodeService,
  ) {
    super(cardRepository, 'Card', 'name');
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

  public async getRandomCards(limit: number): Promise<Card[]> {
    return this.repository.findRandomCards(limit);
  }

  //Location
  public async setLocation(cardId: number, locationId: number): Promise<Card> {
    const card = await this.getById(cardId);
    const location = await this.locationService.getById(locationId);

    card.location = location;
    return this.repository.save(card);
  }

  //Episode
  async setEpisodes(cardId: number, episodeIds: number[]): Promise<Card> {
    const card = await this.getById(cardId, ['episodes']);
    const episodes = await this.episodeService.getEpisodesByIds(episodeIds);

    card.episodes = episodes;
    return this.repository.save(card);
  }

  // --- Rating Value ---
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
