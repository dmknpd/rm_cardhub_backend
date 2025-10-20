import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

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
    return this.repository.findOne({ where: { id }, relations: ['userCard'] });
  }

  public async findActiveAuctionById(id: number): Promise<Auction | null> {
    return this.repository.findOne({
      where: { id, active: true },
      relations: ['userCard', 'createdBy'],
    });
  }

  public async endAuction(id: number): Promise<Auction | null> {
    return this.update(id, { active: false });
  }
}
