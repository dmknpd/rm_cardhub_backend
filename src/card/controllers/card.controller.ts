import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';

import { CardService } from '../services/card.service';
import { JwtAuthGuard } from 'src/user/auth/guards/jwt-auth.guard';
import { SuccessResponse } from 'src/common/types/success-response';
import { CardResponseDto } from '../dto/card/card-response.dto';
import { transformToDto } from 'src/common/utils/transform-to-dto.utils';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import {
  CreateCardDto,
  SetCardEpisodesDto,
  SetCardLocationDto,
  UpdateCardDto,
} from '../dto/card/card.dto';
import { AdminGuard } from 'src/user/auth/guards/admin.guard';
import { AbstractController } from 'src/common/controller/abstract.controller';
import { Card } from 'src/database/entities/cards/card.entity';
import type { DecodedTokenData } from 'src/user/auth/types/jwt';
import { UserRole } from 'src/database/entities/users/user.entity';

@Controller('cards')
export class CardController extends AbstractController<
  Card,
  CardService,
  CardResponseDto
> {
  constructor(cardService: CardService) {
    super(cardService, CardResponseDto, 'Card');
  }

  @Get('/random')
  public async getRandomCards(): Promise<SuccessResponse<CardResponseDto>> {
    const cards = await this.service.getRandomCards(5);

    return {
      message: `Random Cards fetched successfully`,
      data: transformToDto(this.responseDtoClass, cards),
    };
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

  // --- Location ---
  @UseGuards(JwtAuthGuard, AdminGuard)
  @Patch(':id/location')
  public async setLocation(
    @Param('id') id: number,
    @Body() dto: SetCardLocationDto,
    @CurrentUser('role') role: UserRole,
  ): Promise<SuccessResponse<CardResponseDto>> {
    const { locationId } = dto;
    const card = await this.service.setLocation(id, locationId);

    return {
      message: 'Location set successfully',
      data: transformToDto(CardResponseDto, card, role),
    };
  }

  // --- Episodes ---
  @UseGuards(JwtAuthGuard, AdminGuard)
  @Patch(':id/episodes')
  public async setEpisodes(
    @Param('id') id: number,
    @Body() dto: SetCardEpisodesDto,
    @CurrentUser('role') role: UserRole,
  ): Promise<SuccessResponse<CardResponseDto>> {
    const card = await this.service.setEpisodes(id, dto.episodesIds);

    return {
      message: 'Episodes added successfully',
      data: transformToDto(CardResponseDto, card, role),
    };
  }
}
