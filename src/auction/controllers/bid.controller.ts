import { Body, Controller, Param, Post, UseGuards } from '@nestjs/common';

import { AbstractController } from 'src/common/controller/abstract.controller';
import { JwtAuthGuard } from 'src/user/auth/guards/jwt-auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import type { DecodedTokenData } from 'src/user/auth/types/jwt';
import { SuccessResponse } from 'src/common/types/success-response';
import { transformToDto } from 'src/common/utils/transform-to-dto.utils';
import { Bid } from 'src/database/entities/auctions/bid.entity';
import { BidService } from '../services/bid.service';
import { BidResponseDto } from '../dto/bid-response.dto';
import { CreateBidDto } from '../dto/bid.dto';

@Controller('auctions/:auctionId/bids')
export class BidController extends AbstractController<
  Bid,
  BidService,
  BidResponseDto
> {
  constructor(bidService: BidService) {
    super(bidService, BidResponseDto, 'Bid');
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  public async create(
    @Param('auctionId') auctionId: number,
    @Body() dto: CreateBidDto,
    @CurrentUser() tokenData: DecodedTokenData,
  ): Promise<SuccessResponse<BidResponseDto>> {
    const newBid = await this.service.createBid(
      dto,
      auctionId,
      tokenData.userId,
    );

    return {
      message: `${this.entityName} created successfully`,
      data: transformToDto(this.responseDtoClass, newBid, tokenData.role),
    };
  }
}
