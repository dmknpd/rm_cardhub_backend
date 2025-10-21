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

  public async endAuction(id: number): Promise<Auction | null> {
    return this.update(id, { active: false });
  }

  public async findAuctionAndLock(
    manager: EntityManager,
    id: number,
  ): Promise<Auction | null> {
    return manager.findOne(Auction, {
      where: { id },
      lock: { mode: 'pessimistic_write' },
    });
  }
}
