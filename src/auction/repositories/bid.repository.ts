import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';

import { AbstractRepository } from 'src/common/repositories/abstract.repository';
import { Bid } from 'src/database/entities/auctions/bid.entity';

@Injectable()
export class BidRepository extends AbstractRepository<Bid> {
  constructor(
    @InjectRepository(Bid)
    repository: Repository<Bid>,
  ) {
    super(repository);
  }

  public async findHighestBid(auctionId: number): Promise<Bid | null> {
    return this.repository.findOne({
      where: { auction: { id: auctionId } },
      relations: ['user'],
      order: { amount: 'DESC' },
    });
  }

  public async findHighestBidAndUserWithManager(
    manager: EntityManager,
    auctionId: number,
  ): Promise<Bid | null> {
    return manager.findOne<Bid>(Bid, {
      where: { auction: { id: auctionId } },
      order: { amount: 'DESC' },
      relations: ['user'],
    });
  }
}
