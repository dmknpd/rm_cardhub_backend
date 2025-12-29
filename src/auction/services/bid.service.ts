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
import { EntityManager } from 'typeorm';
import { TransactionService } from 'src/transaction/services/transaction.service';
import { UserService } from 'src/user/services/user.service';
import { UserCardService } from 'src/card/services/user-card.service';
import { AuctionEmitterService } from '../events/auction-emitter.service';

@Injectable()
export class BidService extends AbstractService<Bid, BidRepository> {
  constructor(
    bidRepository: BidRepository,
    private readonly auctionService: AuctionService,
    private readonly transactionService: TransactionService,
    private readonly userService: UserService,
    private readonly userCardService: UserCardService,
    private readonly auctionEmitter: AuctionEmitterService,
  ) {
    super(bidRepository, 'Bid');
  }

  public async createBid(
    dto: CreateBidDto,
    auctionId: number,
    userId: number,
  ): Promise<Bid> {
    const { amount } = dto;

    const newBid = await this.repository.manager.transaction(
      async (manager) => {
        const auction =
          await this.auctionService.getAndLockActiveAuctionWithManager(
            manager,
            auctionId,
          );

        //Validate Auction
        if (!auction) {
          throw new NotFoundException('Auction not found or already ended.');
        }

        const now = new Date();
        if (auction.end_time <= now) {
          this.auctionEmitter.emitAuctionEndEvent(auctionId);

          throw new BadRequestException('Auction already ended.');
        }

        if (auction.createdBy.id === userId) {
          throw new BadRequestException('You cannot bid on your own auction.');
        }

        //Validate Card
        const cardId = auction.userCard.card.id;
        const ownsSameCard = await this.userCardService.userHasCardWithManager(
          manager,
          userId,
          cardId,
        );

        if (ownsSameCard) {
          throw new BadRequestException(
            'You already own a card of this type and cannot bid on it.',
          );
        }

        //Validate Balance
        const balance = await this.userService.getUserBalance(userId);

        if (balance < amount) {
          throw new BadRequestException(
            `You don’t have enough balance to place this bid. You have ${balance}, but ${amount} is required.`,
          );
        }

        //Validate Bid
        const highestBid =
          await this.repository.findHighestBidAndUserWithManager(
            manager,
            auction.id,
          );

        if (highestBid && highestBid.user.id === userId) {
          throw new BadRequestException('You already have the highest bid.');
        }

        const currentPrice = highestBid
          ? highestBid.amount
          : auction.start_price;
        const minNextBid = currentPrice + auction.min_bid_step;

        if (amount < minNextBid) {
          throw new BadRequestException(
            `Your bid is too low. Minimum bid is ${minNextBid}.`,
          );
        }

        const maxNextBid = currentPrice + auction.max_bid;

        if (auction.max_bid && amount > maxNextBid) {
          throw new BadRequestException(
            `Your bid is too high. Maximum next bid is ${maxNextBid}.`,
          );
        }

        if (highestBid?.user) {
          const oldBidUser = highestBid.user;

          await this.transactionService.createAuctionRefundTransactionWithManager(
            manager,
            highestBid.amount,
            oldBidUser.id,
            auctionId,
          );

          setImmediate(() => {
            this.auctionEmitter.emitBidOutbidEvent(auctionId, oldBidUser.id);
            this.auctionEmitter.emitBidRefundEvent(auctionId, oldBidUser.id);
          });
        }

        const newBid = await this.repository.createBidWithManager(
          manager,
          amount,
          auctionId,
          userId,
        );

        await this.transactionService.createAuctionBidTransactionWithManager(
          manager,
          amount,
          userId,
          auctionId,
        );

        await this.auctionService.extendAuctionTimerWithManager(
          manager,
          auction,
        );

        return newBid;
      },
    );

    return newBid;
  }

  public async getHighestBid(auctionId: number): Promise<Bid | null> {
    return this.repository.findHighestBid(auctionId);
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
