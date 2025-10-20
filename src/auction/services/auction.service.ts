import { BadRequestException, Injectable } from '@nestjs/common';

import { AbstractService } from 'src/common/services/abstract.service';
import { Auction } from 'src/database/entities/auctions/auction.entity';
import { AuctionRepository } from '../repositories/auction.repository';
import { CreateAuctionDto } from '../dto/auction.dto';
import { UserCardService } from 'src/card/services/user-card.service';
import { Cron, CronExpression } from '@nestjs/schedule';
import { EventEmitter2, OnEvent } from '@nestjs/event-emitter';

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
    const { userCardId } = dto;

    const userCard = await this.userCardService.getByUserCardIdWithAuction(
      userId,
      userCardId,
    );

    if (userCard?.auction) {
      throw new BadRequestException('This card is already on auction.');
    }

    const auction = await this.create({
      ...dto,
      userCard: { id: userCardId },
      createdBy: { id: userId },
    });

    return auction;
  }

  public async getAllPaginated(
    skip: number,
    take: number,
  ): Promise<[Auction[], number]> {
    return super.getAllPaginated(skip, take, ['userCard', 'userCard.card']);
  }

  public async getById(id: number): Promise<Auction> {
    return super.getById(id, [
      'userCard',
      'userCard.card',
      'createdBy',
      'bids',
    ]);
  }

  public async getActiveAuctionById(id: number): Promise<Auction> {
    const auction = await this.repository.findActiveAuctionById(id);

    if (!auction) {
      throw new BadRequestException(
        `${this.entityName} not found or already ended`,
      );
    }

    const auctionEndTime =
      auction.created_at.getTime() + auction.duration_seconds * 1000;

    if (Date.now() > auctionEndTime) {
      if (auction.active) {
        this.emitAuctionEndEvent(auction.id);
      }

      throw new BadRequestException('Auction has already ended.');
    }

    return auction;
  }

  public async extendAuctionTimer(auction: Auction): Promise<void> {
    const auctionEndTime =
      auction.created_at.getTime() + auction.duration_seconds * 1000;

    const timeLeft = auctionEndTime - Date.now();
    const extensionWindowMs = auction.extension_seconds * 1000;

    if (timeLeft < extensionWindowMs) {
      const newDuration = auction.duration_seconds + auction.extension_seconds;

      await this.update(auction.id, {
        duration_seconds: newDuration,
      });
    }
  }

  public async endAuction(id: number): Promise<Auction | null> {
    await this.getActiveAuctionById(id);

    return this.repository.endAuction(id);
  }

  public async endExpiredAuctions() {
    const now = new Date();
    const auctions = await this.repository.findAllActiveAuctions();

    for (const auction of auctions) {
      const auctionEnd = new Date(
        auction.created_at.getTime() + auction.duration_seconds * 1000,
      );

      if (auctionEnd <= now) {
        this.emitAuctionEndEvent(auction.id);
      }
    }
  }

  // --- Schedule ---
  @Cron(CronExpression.EVERY_MINUTE)
  public async handleCron() {
    await this.endExpiredAuctions();
  }

  @OnEvent(AUCTION_END_EVENT)
  public async handleAuctionFinished(auctionId: number) {
    await this.endAuction(auctionId);
  }

  public emitAuctionEndEvent(auctionId: number) {
    this.eventEmitter.emit(AUCTION_END_EVENT, auctionId);
  }
}
