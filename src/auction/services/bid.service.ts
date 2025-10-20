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

  //TODO: ADD USER COINS BALANCE FUNCTIONALITY
  public async createBid(
    dto: CreateBidDto,
    auctionId: number,
    userId: number,
  ): Promise<Bid> {
    const { amount } = dto;
    const auction = await this.auctionService.getActiveAuctionById(auctionId);

    if (auction.createdBy.id === userId) {
      throw new BadRequestException('You cannot bid on your own auction.');
    }

    const highestBid = await this.getHighestBid(auctionId);
    const currentPrice = highestBid ? highestBid.amount : auction.start_price;
    const minNextBid = currentPrice + auction.min_bid_step;

    if (amount < minNextBid) {
      throw new BadRequestException(
        `Your bid is too low. Minimum bid is ${minNextBid}.`,
      );
    }

    if (auction.max_bid && amount > auction.max_bid) {
      throw new BadRequestException(
        `Your bid is too high. Maximum bid is ${auction.max_bid}.`,
      );
    }

    //TODO anti snipe system

    const newBid = await this.create({
      amount: dto.amount,
      user: { id: userId },
      auction: { id: auctionId },
    });

    return newBid;
  }

  public async getHighestBid(auctionId: number): Promise<Bid | null> {
    return this.repository.findHighestBid(auctionId);
  }
}
