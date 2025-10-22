import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, LessThanOrEqual, Repository } from 'typeorm';

import { AbstractRepository } from 'src/common/repositories/abstract.repository';
import { Auction } from 'src/database/entities/auctions/auction.entity';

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

  public async findActiveAndHighestBidWithManager(
    manager: EntityManager,
    auctionId: number,
  ): Promise<Auction | null> {
    const auction = await manager
      .getRepository(Auction)
      .createQueryBuilder('auction')
      .leftJoinAndSelect('auction.userCard', 'userCard')
      .leftJoinAndSelect('userCard.user', 'user')
      .leftJoinAndSelect('auction.createdBy', 'createdBy')
      .leftJoinAndSelect(
        'auction.bids',
        'bid',
        'bid.amount = (SELECT MAX(b.amount) FROM bids b WHERE b.auction_id = auction.id)',
      )
      .leftJoinAndSelect('bid.user', 'bidUser')
      .where('auction.id = :auctionId', { auctionId })
      .andWhere('auction.active = true')
      .getOne();

    return auction;
  }
}
