import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, LessThanOrEqual, Repository } from 'typeorm';

import { AbstractRepository } from 'src/common/repositories/abstract.repository';
import { Auction } from 'src/database/entities/auctions/auction.entity';
import { Card } from 'src/database/entities/cards/card.entity';

@Injectable()
export class AuctionRepository extends AbstractRepository<Auction> {
  constructor(
    @InjectRepository(Auction)
    repository: Repository<Auction>,
  ) {
    super(repository);
  }

  public async findByIdWithUserCard(id: number): Promise<Auction | null> {
    return this.findOne({ id }, ['userCard']);
  }

  public async findActiveAuctionById(id: number): Promise<Auction | null> {
    return this.findOne({ id, active: true }, ['userCard', 'createdBy']);
  }

  public async findAllExpiredAuctions(): Promise<Auction[]> {
    return this.findAll({
      active: true,
      end_time: LessThanOrEqual(new Date()),
    });
  }

  public async findActiveAndLockWithManager(
    manager: EntityManager,
    auctionId: number,
  ): Promise<Auction | null> {
    return manager.findOne(Auction, {
      where: { id: auctionId, active: true },
      lock: { mode: 'pessimistic_write' },
    });
  }

  public async findAndLockActiveAuctionWithManager(
    manager: EntityManager,
    auctionId: number,
  ): Promise<Auction | null> {
    const auction = await manager
      .getRepository(Auction)
      .createQueryBuilder('auction')
      .innerJoinAndSelect('auction.userCard', 'userCard')
      .innerJoinAndSelect('userCard.user', 'user')
      .innerJoinAndSelect('userCard.card', 'card')
      .innerJoinAndSelect('auction.createdBy', 'createdBy')
      .where('auction.id = :id', { id: auctionId })
      .andWhere('auction.active = true')
      .setLock('pessimistic_write')
      .getOne();

    return auction;
  }

  public async findAllPaginatedWithSearch(
    skip: number,
    take: number,
    search?: string,
    sort?: keyof Auction | keyof Card,
    order: 'ASC' | 'DESC' = 'DESC',
    filters?: string,
  ): Promise<[Auction[], number]> {
    const query = this.repository
      .createQueryBuilder('auction')
      .leftJoinAndSelect('auction.userCard', 'userCard')
      .leftJoinAndSelect('userCard.card', 'card')
      .leftJoinAndSelect('auction.createdBy', 'createdBy')
      .skip(skip)
      .take(take);

    /* ---------- SEARCH ---------- */
    if (search) {
      query.andWhere('LOWER(card.name) LIKE :search', {
        search: `%${search.toLowerCase()}%`,
      });
    }

    /* ---------- FILTERS ---------- */
    if (filters) {
      const parsed = this.parseFilters(filters);

      Object.entries(parsed).forEach(([key, value]) => {
        const column = this.resolveColumn(key);

        if (Array.isArray(value)) {
          query.andWhere(`${column} IN (:...${key})`, { [key]: value });
        } else {
          query.andWhere(`${column} = :${key}`, { [key]: value });
        }
      });
    }

    /* ---------- SORT ---------- */
    query.addOrderBy('auction.active', 'DESC');

    if (sort) {
      const column = this.resolveColumn(sort);
      query.addOrderBy(column, order);
    } else {
      query.addOrderBy('auction.end_time', 'DESC');
    }

    return query.getManyAndCount();
  }

  private resolveColumn(field: string): string {
    const auctionFields: Array<keyof Auction> = [
      'active',
      'canceled',
      'end_time',
      'created_at',
    ];

    const cardFields: Array<keyof Card> = ['name', 'rarity', 'character_type'];

    if (auctionFields.includes(field as keyof Auction)) {
      return `auction.${field}`;
    }

    if (cardFields.includes(field as keyof Card)) {
      return `card.${field}`;
    }

    throw new Error(`Unsupported filter or sort field: ${field}`);
  }

  public async findRandomActiveAuctions(limit: number): Promise<Auction[]> {
    return this.repository
      .createQueryBuilder('auction')
      .leftJoinAndSelect('auction.userCard', 'userCard')
      .leftJoinAndSelect('userCard.card', 'card')
      .leftJoinAndSelect('auction.createdBy', 'createdBy')
      .where('auction.active = true')
      .andWhere('auction.end_time > NOW()')
      .orderBy('RANDOM()')
      .limit(limit)
      .getMany();
  }

  async findAuctionPriceHistory(
    cardId: number,
  ): Promise<{ date: Date; price: number }[]> {
    const auctions = await this.repository
      .createQueryBuilder('auction')
      .innerJoin('auction.userCard', 'userCard')
      .innerJoin('auction.bids', 'bid')
      .where('userCard.card_id = :cardId', { cardId })
      .andWhere('auction.active = false')
      .andWhere('auction.canceled = false')
      .select(['auction.end_time', 'MAX(bid.amount) AS max_bid_amount'])
      .groupBy('auction.id, auction.end_time')
      .orderBy('auction.end_time', 'ASC')
      .getRawMany<{
        auction_end_time: Date;
        max_bid_amount: string | number;
      }>();

    return auctions.map((auction) => ({
      date: auction.auction_end_time,
      price: Number(auction.max_bid_amount),
    }));
  }
}
