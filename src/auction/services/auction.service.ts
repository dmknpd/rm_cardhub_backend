import { BadRequestException, Injectable } from '@nestjs/common';

import { AbstractService } from 'src/common/services/abstract.service';
import { Auction } from 'src/database/entities/auctions/auction.entity';
import { AuctionRepository } from '../repositories/auction.repository';
import { CreateAuctionDto } from '../dto/auction.dto';
import { UserCardService } from 'src/card/services/user-card.service';
import { Cron, CronExpression } from '@nestjs/schedule';
import { EntityManager } from 'typeorm';
import { BidRepository } from '../repositories/bid.repository';
import { TransactionService } from 'src/transaction/services/transaction.service';
import { AuctionEmitterService } from '../events/auction-emitter.service';
import { CardEmitterService } from 'src/card/events/card-emitter.service';

@Injectable()
export class AuctionService extends AbstractService<
  Auction,
  AuctionRepository
> {
  constructor(
    auctionRepository: AuctionRepository,
    private readonly userCardService: UserCardService,
    private readonly transactionService: TransactionService,
    private readonly bidRepository: BidRepository,
    private readonly auctionEmitter: AuctionEmitterService,
    private readonly cardEmitter: CardEmitterService,
  ) {
    super(auctionRepository, 'Auction');
  }

  public async createAuction(
    dto: CreateAuctionDto,
    userId: number,
  ): Promise<Auction> {
    const { userCardId, min_duration_seconds } = dto;

    await this.ensureCardAvailableForAuction(userId, userCardId);

    const endTime = new Date(
      new Date().getTime() + min_duration_seconds * 1000,
    );

    const auction = await this.create({
      ...dto,
      userCard: { id: userCardId },
      createdBy: { id: userId },
      end_time: endTime,
    });

    setImmediate(() => {
      this.auctionEmitter.emitAuctionStartEvent(auction.id);
    });

    return auction;
  }

  public async getAllPaginatedWithSearch(
    skip: number,
    take: number,
    search?: string,
    sort: keyof Auction = 'end_time',
    order?: 'ASC' | 'DESC',
    filters?: string,
  ): Promise<[Auction[], number]> {
    return this.repository.findAllPaginatedWithSearch(
      skip,
      take,
      search,
      sort,
      order,
      filters,
    );
  }

  public async getByIdWithDetails(id: number): Promise<Auction> {
    return super.getByIdWithDetails(id, [
      'userCard',
      'userCard.card',
      'createdBy',
    ]);
  }

  public async getActiveAuctionById(auctionId: number): Promise<Auction> {
    const auction = await this.repository.findActiveAuctionById(auctionId);

    if (!auction) {
      throw new BadRequestException(
        `${this.entityName} not found or already ended`,
      );
    }

    return auction;
  }

  public async getRandomAuctions(limit: number): Promise<Auction[]> {
    return this.repository.findRandomActiveAuctions(limit);
  }

  public async ensureCardAvailableForAuction(
    userId: number,
    userCardId: number,
  ): Promise<void> {
    await this.userCardService.getCardWithActiveAuction(userId, userCardId);
  }

  public async getAndLockActiveAuctionWithManager(
    manager: EntityManager,
    auctionId: number,
  ): Promise<Auction | null> {
    const auction = await this.repository.findAndLockActiveAuctionWithManager(
      manager,
      auctionId,
    );

    return auction;
  }

  // --- Timer ---
  public async extendAuctionTimerWithManager(
    manager: EntityManager,
    auction: Auction,
  ): Promise<void> {
    const now = Date.now();
    const extensionMs = auction.extension_seconds * 1000;
    const timeLeft = auction.end_time.getTime() - now;

    if (timeLeft > 0 && timeLeft <= extensionMs) {
      auction.end_time = new Date(auction.end_time.getTime() + extensionMs);

      await this.repository.saveWithManager(manager, auction);

      console.log('Auction timer extended for auction: ', auction.id);
    }
  }

  public async endAuction(auctionId: number): Promise<Auction | null> {
    return this.repository.manager.transaction(async (manager) => {
      const auction = await this.getAndLockActiveAuctionWithManager(
        manager,
        auctionId,
      );

      if (!auction || !auction.active) return null;

      const highestBid =
        await this.bidRepository.findHighestBidAndUserWithManager(
          manager,
          auctionId,
        );

      const userCard = auction.userCard;

      const userCardId = auction.userCard.id;
      const cardId = userCard.card.id;
      const oldOwnerId = userCard.user.id;

      if (highestBid?.user) {
        const winnerId = highestBid.user.id;

        await this.userCardService.changeUserCardOwnerWithManager(
          manager,
          userCardId,
          winnerId,
        );

        await this.transactionService.createAuctionPaymentTransactionWithManager(
          manager,
          highestBid.amount,
          winnerId,
          auction.createdBy.id,
          auctionId,
        );

        console.log(
          `Transferring card ${userCardId} to user ${winnerId} for auction ${auctionId}`,
        );

        setImmediate(() => {
          this.cardEmitter.emitCardOwnerChangedEvent(
            cardId,
            oldOwnerId,
            winnerId,
          );
        });
      } else {
        console.log(
          `No bids for auction ${auctionId}. Card ${userCardId} remains with user ${auction.createdBy.id}`,
        );
      }

      auction.active = false;
      await manager.save(auction);

      return auction;
    });
  }

  public async cancelAuction(
    auctionId: number,
    userId: number,
    isAdmin = false,
  ): Promise<Auction | null> {
    return this.repository.manager.transaction(async (manager) => {
      const auction = await this.getAndLockActiveAuctionWithManager(
        manager,
        auctionId,
      );

      if (!auction || !auction.active) return null;

      if (!isAdmin && auction.createdBy.id !== userId) {
        throw new BadRequestException(
          'You are not allowed to cancel this auction.',
        );
      }

      const highestBid =
        await this.bidRepository.findHighestBidAndUserWithManager(
          manager,
          auctionId,
        );

      if (highestBid) {
        if (!isAdmin) {
          throw new BadRequestException(
            'Cannot cancel auction: bids have already been placed.',
          );
        }

        await this.transactionService.createAuctionRefundTransactionWithManager(
          manager,
          highestBid.amount,
          highestBid.user.id,
          auctionId,
        );
      }

      auction.active = false;
      auction.canceled = true;
      auction.end_time = new Date();

      await manager.save(auction);

      if (highestBid?.user) {
        const highestBidUserId = highestBid.user.id;

        setImmediate(() => {
          this.auctionEmitter.emitBidRefundEvent(auctionId, highestBidUserId);
        });
      }

      setImmediate(() => {
        this.auctionEmitter.emitAuctionCancelEvent(auctionId);
      });

      console.log(
        `Auction ${auctionId} canceled. Card ${auction.userCard.card.name} remains with user ${auction.createdBy.id}`,
      );

      return auction;
    });
  }

  public getPriceHistoryByCard(cardId: number) {
    return this.repository.findAuctionPriceHistory(cardId);
  }

  // --- Schedule ---
  @Cron(CronExpression.EVERY_MINUTE)
  public async handleCron() {
    await this.endExpiredAuctions();
  }

  public async endExpiredAuctions() {
    const auctions = await this.repository.findAllExpiredAuctions();

    for (const auction of auctions) {
      this.auctionEmitter.emitAuctionEndEvent(auction.id);
    }
  }
}
