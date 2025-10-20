import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';

import { AbstractController } from 'src/common/controller/abstract.controller';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { AdminGuard } from 'src/common/guards/admin.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import type { DecodedTokenData } from 'src/user/auth/types/jwt';
import { SuccessResponse } from 'src/common/types/success-response';
import { transformToDto } from 'src/common/utils/transform-to-dto.utils';
import { Auction } from 'src/database/entities/auctions/auction.entity';
import { AuctionService } from '../services/auction.service';
import { AuctionResponseDto } from '../dto/auction-response.dto';
import { CreateAuctionDto } from '../dto/auction.dto';

@Controller('auctions')
export class AuctionController extends AbstractController<
  Auction,
  AuctionService,
  AuctionResponseDto
> {
  constructor(auctionService: AuctionService) {
    super(auctionService, AuctionResponseDto, 'Auction');
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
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
}
