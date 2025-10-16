import {
  Body,
  Controller,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';

import { CardService } from '../services/card.service';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { SuccessResponse } from 'src/common/types/success-response';
import { CardResponseDto } from '../dto/card-response.dto';
import { transformToDto } from 'src/common/utils/transform-to-dto.utils';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { CreateCardDto, UpdateCardDto } from '../dto/card.dto';
import { AdminGuard } from 'src/common/guards/admin.guard';
import { AbstractController } from 'src/common/controller/abstract.controller';
import { Card } from 'src/database/entities/cards/card.entity';
import type { DecodedTokenData } from 'src/user/auth/types/jwt';

@Controller('cards')
export class CardController extends AbstractController<
  Card,
  CardService,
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
      message: `${this.entityName} created successfully`,
      data: transformToDto(CardResponseDto, newCard, currentUser.role),
    };
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Patch(':id')
  public async update(
    @Param('id') id: number,
    @Body() dto: UpdateCardDto,
    @CurrentUser() currentUser: DecodedTokenData,
  ): Promise<SuccessResponse<CardResponseDto>> {
    const updated = await this.service.update(id, dto);

    return {
      message: `${this.entityName} updated successfully`,
      data: transformToDto(this.responseDtoClass, updated, currentUser.role),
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
