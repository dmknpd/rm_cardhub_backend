import { Body, Controller, Post, UseGuards } from '@nestjs/common';

import { CardService } from '../services/card.service';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { SuccessResponse } from 'src/common/types/success-response';
import { CardResponseDto } from '../dto/card-response.dto';
import { transformToDto } from 'src/common/utils/transform-to-dto.utils';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { CreateCardDto } from '../dto/card.dto';
import { AdminGuard } from 'src/common/guards/admin.guard';
import { AbstractController } from 'src/common/controller/abstract.controller';
import { Card } from 'src/database/entities/cards/card.entity';
import type { DecodedTokenData } from 'src/user/auth/types/jwt';

@Controller('cards')
export class CardController extends AbstractController<
  Card,
  CardService,
  CreateCardDto,
  CardResponseDto
> {
  constructor(cardService: CardService) {
    super(cardService, CardResponseDto, 'Card');
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post()
  public async create(
    @Body() dto: CreateCardDto,
    @CurrentUser() currentUser: DecodedTokenData,
  ): Promise<SuccessResponse<CardResponseDto>> {
    const newCard = await this.service.createCard(dto, currentUser.userId);

    return {
      message: 'Card created successfully',
      data: transformToDto(CardResponseDto, newCard, currentUser.role),
    };
  }

  // //TODO: add relations
  // @UseGuards(JwtAuthGuard)
  // @Get(':id')
  // public async getCardDetails(
  //   @Param('id', ParseIntPipe) id: number,
  //   @CurrentUser() currentUser: DecodedTokenData,
  // ): Promise<SuccessResponse<CardResponseDto>> {
  //   const card = await this.cardService.getById(id);

  //   return {
  //     message: 'Card details fetched successfully',
  //     data: transformToDto(CardResponseDto, card, currentUser.role),
  //   };
  // }
}
