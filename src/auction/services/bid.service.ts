import { BadRequestException, Injectable } from '@nestjs/common';

import { AbstractService } from 'src/common/services/abstract.service';
import { Bid } from 'src/database/entities/auctions/bid.entity';
import { BidRepository } from '../repositories/bid.repository';
import { CreateBidDto } from '../dto/bid.dto';
import { AuctionService } from './auction.service';

@Injectable()
export class BidService extends AbstractService<Bid, BidRepository> {
  constructor(
    bidRepository: BidRepository,
    private readonly auctionService: AuctionService,
  ) {
    super(bidRepository, 'Bid');
  }

  public async createBid(
    dto: CreateBidDto,
    aucId: number,
    userId: number,
  ): Promise<Bid> {
    const { amount } = dto;
    const auction = await this.auctionService.getActiveAuctionById(aucId);

    if (auction.createdBy.id === userId) {
      throw new BadRequestException('You cannot bid on your own auction.');
    }

    const highestBid = await this.getHighestBid(aucId);
    const currentPrice = highestBid ? highestBid.amount : auction.start_price;
    const minNextBid = currentPrice + auction.min_bid_step;

    if (amount < minNextBid) {
      throw new BadRequestException(
        `Your bid is too low. Minimum bid is ${minNextBid}.`,
      );
    }

    const newBid = await this.create({
      amount: dto.amount,
      user: { id: userId },
      auction: { id: aucId },
    });

    return newBid;
  }

  public async getHighestBid(auctionId: number): Promise<Bid | null> {
    return this.repository.findHighestBid(auctionId);
  }
}
