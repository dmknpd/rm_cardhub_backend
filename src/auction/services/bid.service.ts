import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { AbstractService } from 'src/common/services/abstract.service';
import { Bid } from 'src/database/entities/auctions/bid.entity';
import { BidRepository } from '../repositories/bid.repository';
import { CreateBidDto } from '../dto/bid.dto';
import { AuctionService } from './auction.service';
import { Auction } from 'src/database/entities/auctions/auction.entity';
import { EntityManager } from 'typeorm';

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
    auctionId: number,
    userId: number,
  ): Promise<Bid> {
    const { amount } = dto;
    const auction = await this.auctionService.getActiveAuctionById(auctionId);

    const now = new Date();
    if (auction.end_time <= now) {
      this.auctionService.emitAuctionEndEvent(auctionId);

      throw new BadRequestException('Auction already ended.');
    }

    if (auction.createdBy.id === userId) {
      throw new BadRequestException('You cannot bid on your own auction.');
    }

    await this.validateBid(auction, amount, userId);

    //

    const newBid = await this.create({
      amount,
      user: { id: userId },
      auction: { id: auctionId },
    });

    await this.auctionService.extendAuctionTimer(auction);

    return newBid;
  }

  public async getHighestBid(auctionId: number): Promise<Bid | null> {
    return this.repository.findHighestBid(auctionId);
  }

  private async validateBid(
    auction: Auction,
    amount: number,
    userId: number,
  ): Promise<void> {
    const highestBid = await this.getHighestBid(auction.id);

    if (highestBid && highestBid.user.id === userId) {
      throw new BadRequestException('You already have the highest bid.');
    }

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
  }

  public async getHighestBidAndUserWithManager(
    manager: EntityManager,
    auctionId: number,
  ): Promise<Bid> {
    const highestBid = await this.repository.findHighestBidAndUserWithManager(
      manager,
      auctionId,
    );

    if (!highestBid) {
      throw new NotFoundException(`${this.entityName} not found`);
    }

    return highestBid;
  }
}
