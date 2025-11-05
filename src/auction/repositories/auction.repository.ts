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
}
