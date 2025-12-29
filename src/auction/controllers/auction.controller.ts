import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';

import { AbstractController } from 'src/common/controller/abstract.controller';
import { JwtAuthGuard } from 'src/user/auth/guards/jwt-auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import type { DecodedTokenData } from 'src/user/auth/types/jwt';
import { SuccessResponse } from 'src/common/types/success-response';
import { transformToDto } from 'src/common/utils/transform-to-dto.utils';
import { Auction } from 'src/database/entities/auctions/auction.entity';
import { AuctionService } from '../services/auction.service';
import { AuctionResponseDto } from '../dto/auction-response.dto';
import { CreateAuctionDto } from '../dto/auction.dto';
import { BidService } from '../services/bid.service';
import { BidResponseDto } from '../dto/bid-response.dto';
import { UserRole } from 'src/database/entities/users/user.entity';

@Controller('auctions')
export class AuctionController extends AbstractController<
  Auction,
  AuctionService,
  AuctionResponseDto
> {
  constructor(
    auctionService: AuctionService,
    private bidService: BidService,
  ) {
    super(auctionService, AuctionResponseDto, 'Auction');
  }

  @Get('/random')
  public async getRandomActiveAuctions(): Promise<
    SuccessResponse<AuctionResponseDto>
  > {
    const cards = await this.service.getRandomAuctions(5);
    return {
      message: `Random Active Auctions fetched successfully`,
      data: transformToDto(this.responseDtoClass, cards),
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  public async create(
    @Body() dto: CreateAuctionDto,
    @CurrentUser() tokenData: DecodedTokenData,
  ): Promise<SuccessResponse<AuctionResponseDto>> {
    const newAuction = await this.service.createAuction(dto, tokenData.userId);

    return {
      message: `${this.entityName} created successfully`,
      data: transformToDto(this.responseDtoClass, newAuction, tokenData.role),
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  public async getByIdWithMaxBid(
    @Param('id') id: number,
    @CurrentUser() currentUser: DecodedTokenData,
  ): Promise<
    SuccessResponse<{ auction: AuctionResponseDto; maxBid: BidResponseDto }>
  > {
    const auction = await this.service.getByIdWithDetails(id);
    const maxBid = await this.bidService.getHighestBid(id);

    return {
      message: `${this.entityName} fetched successfully`,
      data: {
        auction: transformToDto(
          this.responseDtoClass,
          auction,
          currentUser.role,
        ),
        maxBid: transformToDto(BidResponseDto, maxBid, currentUser.role),
      },
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/cancel')
  public async cancelAuction(
    @Param('id') id: number,
    @CurrentUser() currentUser: DecodedTokenData,
  ): Promise<SuccessResponse<AuctionResponseDto>> {
    const { userId, role } = currentUser;
    const isAdmin = role === UserRole.ADMIN;

    const auction = await this.service.cancelAuction(id, userId, isAdmin);

    return {
      message: `Auction canceled successfully`,
      data: transformToDto(this.responseDtoClass, auction, currentUser.role),
    };
  }

  //  --- Card Price History ---
  @UseGuards(JwtAuthGuard)
  @Get('cards/:cardId/price-history')
  public async getPriceHistory(@Param('cardId') cardId: number) {
    const priceHistory = await this.service.getPriceHistoryByCard(cardId);

    return {
      message: `Card ${cardId} price history fetched successfully`,
      data: priceHistory,
    };
  }
}
