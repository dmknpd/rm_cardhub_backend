import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { AbstractService } from 'src/common/services/abstract.service';
import { Auction } from 'src/database/entities/auctions/auction.entity';
import { AuctionRepository } from '../repositories/auction.repository';
import { CreateAuctionDto } from '../dto/auction.dto';
import { UserCardService } from 'src/card/services/user-card.service';
import { Cron, CronExpression } from '@nestjs/schedule';
import { EventEmitter2, OnEvent } from '@nestjs/event-emitter';
import { EntityManager } from 'typeorm';
import { Bid } from 'src/database/entities/auctions/bid.entity';

export const AUCTION_END_EVENT = 'auction.end';

@Injectable()
export class AuctionService extends AbstractService<
  Auction,
  AuctionRepository
> {
  constructor(
    auctionRepository: AuctionRepository,
    private readonly userCardService: UserCardService,
    private readonly eventEmitter: EventEmitter2,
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

    return auction;
  }

  public async getAllPaginated(
    skip: number,
    take: number,
  ): Promise<[Auction[], number]> {
    return super.getAllPaginated(skip, take, ['userCard', 'userCard.card']);
  }

  public async getByIdWithDetails(id: number): Promise<Auction> {
    return super.getByIdWithDetails(id, [
      'userCard',
      'userCard.card',
      'createdBy',
      'bids',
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

  public async ensureCardAvailableForAuction(
    userId: number,
    userCardId: number,
  ): Promise<void> {
    const userCardWithActiveAuction =
      await this.userCardService.getCardWithActiveAuction(userId, userCardId);

    if (!userCardWithActiveAuction) {
      throw new NotFoundException('User card not found');
    }

    if (userCardWithActiveAuction.auctions?.length) {
      throw new BadRequestException('This card is already on active auction.');
    }
  }

  // --- Timer ---
  public async updateEndTimeSafe(auctionId: number): Promise<boolean> {
    return this.repository.manager.transaction(
      async (manager: EntityManager) => {
        const auctionRepository = manager.getRepository(Auction);

        const auction = await auctionRepository.findOne({
          where: { id: auctionId },
          lock: { mode: 'pessimistic_write' },
        });

        if (!auction) return false;

        const now = Date.now();
        const extensionMs = auction.extension_seconds * 1000;
        const timeLeft = auction.end_time.getTime() - now;

        if (timeLeft > 0 && timeLeft <= extensionMs) {
          auction.end_time = new Date(auction.end_time.getTime() + extensionMs);
          await manager.save(auction);
          return true;
        }

        return false;
      },
    );
  }

  public async extendAuctionTimer(auction: Auction): Promise<void> {
    const extended = await this.updateEndTimeSafe(auction.id);

    if (extended) {
      console.log('Auction timer extended for auction: ', auction.id);
    }
  }

  public async endAuction(auctionId: number): Promise<Auction | null> {
    return this.repository.manager.transaction(async (manager) => {
      const auctionRepository = manager.getRepository(Auction);
      const bidRepository = manager.getRepository(Bid);

      const auction = await auctionRepository.findOne({
        where: { id: auctionId },
        lock: { mode: 'pessimistic_write' },
      });

      if (!auction || !auction.active) return null;

      const fullAuction = await auctionRepository.findOne({
        where: { id: auctionId },
        relations: ['userCard', 'userCard.user', 'createdBy'],
      });

      if (!fullAuction || !fullAuction.userCard) return null;

      const userCard = fullAuction.userCard;

      const highestBid = await bidRepository.findOne({
        where: { auction: { id: auctionId } },
        order: { amount: 'DESC' },
        relations: ['user'],
      });

      if (highestBid?.user) {
        const winner = highestBid.user;

        userCard.user = winner;
        userCard.obtained_at = new Date();

        await manager.save(userCard);

        console.log(
          `Transferring card ${userCard.id} to user ${winner.id} for auction ${auctionId}`,
        );
      } else {
        console.log(
          `No bids for auction ${auctionId}. Card ${userCard.id} remains with user ${auction.createdBy.id}`,
        );
      }

      auction.active = false;
      await manager.save(auction);

      return auction;
    });
  }

  public async endExpiredAuctions() {
    const auctions = await this.repository.findAllExpiredAuctions();

    for (const auction of auctions) {
      this.emitAuctionEndEvent(auction.id);
    }
  }

  // --- Schedule ---
  @Cron(CronExpression.EVERY_MINUTE)
  public async handleCron() {
    await this.endExpiredAuctions();
  }

  @OnEvent(AUCTION_END_EVENT)
  public async handleAuctionEnd(auctionId: number) {
    console.log('Auction ', auctionId, ' has ended');
    await this.endAuction(auctionId);
  }

  public emitAuctionEndEvent(auctionId: number) {
    this.eventEmitter.emit(AUCTION_END_EVENT, auctionId);
  }
}
