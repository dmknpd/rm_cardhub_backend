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

  public async findAllWithUserCardAndCount(
    skip: number,
    take: number,
  ): Promise<[Auction[], number]> {
    return this.repository.findAndCount({
      skip,
      take,
      relations: ['userCard'],
    });
  }
}
