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

@Injectable()
export class AuctionService extends AbstractService<
  Auction,
  AuctionRepository
> {
  constructor(
    auctionRepository: AuctionRepository,
    private readonly userCardService: UserCardService,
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
    return this.repository.findAllWithUserCardAndCount(skip, take);
  }

  public async getById(id: number): Promise<Auction> {
    const entity = await this.repository.findOneById(id, ['userCard']);

    if (!entity) {
      throw new NotFoundException(`${this.entityName} with id ${id} not found`);
    }
    return entity;
  }
}
