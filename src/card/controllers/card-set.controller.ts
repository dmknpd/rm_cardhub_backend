import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CardSetService } from '../services/card-set.service';

import { JwtAuthGuard } from 'src/user/auth/guards/jwt-auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import {
  PaginatedSuccessResponse,
  SuccessResponse,
} from 'src/common/types/success-response';
import { CardSetResponseDto } from '../dto/card-set/card-set-response.dto';
import { transformToDto } from 'src/common/utils/transform-to-dto.utils';
import { AdminGuard } from 'src/user/auth/guards/admin.guard';
import {
  CreateCardSetDto,
  UpdateCardSetDto,
} from '../dto/card-set/card-set.dto';
import { AbstractController } from 'src/common/controller/abstract.controller';
import { CardSet } from 'src/database/entities/cards/card_set.entity';
import type { DecodedTokenData } from 'src/user/auth/types/jwt';
import { UserService } from 'src/user/services/user.service';
import { UserResponseDto } from 'src/user/dto/user-response.dto';

@Controller('card-sets')
export class CardSetController extends AbstractController<
  CardSet,
  CardSetService,
  CardSetResponseDto
> {
  constructor(
    cardSetService: CardSetService,
    private readonly userService: UserService,
  ) {
    super(cardSetService, CardSetResponseDto, 'Card Set');
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post()
  public async create(
    @Body() dto: CreateCardSetDto,
    @CurrentUser() tokenData: DecodedTokenData,
  ): Promise<SuccessResponse<CardSetResponseDto>> {
    const newCardSet = await this.service.createCardSet(dto);

    return {
      message: `${this.entityName} created successfully`,
      data: transformToDto(CardSetResponseDto, newCardSet, tokenData.role),
    };
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Patch(':id')
  public async update(
    @Param('id') id: number,
    @Body() dto: UpdateCardSetDto,
    @CurrentUser() currentUser: DecodedTokenData,
  ): Promise<SuccessResponse<CardSetResponseDto>> {
    const updated = await this.service.updateCardSet(id, dto);

    return {
      message: `${this.entityName} updated successfully`,
      data: transformToDto(this.responseDtoClass, updated, currentUser.role),
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get('user/:userId/completed')
  public async getCompletedSetsByUser(
    @Param('userId') userId: number,
    @CurrentUser() currentUser: DecodedTokenData,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
    @Query('sortBy') sortBy?: keyof CardSet,
    @Query('sortDir') sortDir: 'ASC' | 'DESC' = 'DESC',
    @Query('search') search?: string,
  ): Promise<
    PaginatedSuccessResponse<{
      cardSets: CardSetResponseDto;
      user: UserResponseDto;
    }>
  > {
    const skip = (page - 1) * limit;

    const [cardSetWithCards, total] =
      await this.service.getCompletedCardSetsForUser(
        userId,
        skip,
        limit,
        search,
        sortBy,
        sortDir,
      );

    const user = await this.userService.getById(userId);

    return {
      message: `Completed ${this.entityName}s for user ${userId} fetched successfully`,
      data: {
        cardSets: transformToDto(
          this.responseDtoClass,
          cardSetWithCards,
          currentUser.role,
        ),
        user: transformToDto(UserResponseDto, user, currentUser.role),
      },
      pagination: {
        total,
        page,
        totalPages: Math.ceil(total / limit),
        limit,
      },
    };
  }

  // --- Cards ---
  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post(':id/cards/:cardId')
  public async addCardToSet(
    @Param('id') id: number,
    @Param('cardId') cardId: number,
    @CurrentUser() currentUser: DecodedTokenData,
  ): Promise<SuccessResponse<CardSetResponseDto>> {
    const updatedSet = await this.service.addCardToSet(id, cardId);

    return {
      message: `Card added to ${this.entityName} successfully`,
      data: transformToDto(this.responseDtoClass, updatedSet, currentUser.role),
    };
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Delete(':id/cards/:cardId')
  public async removeCardFromSet(
    @Param('id') id: number,
    @Param('cardId') cardId: number,
    @CurrentUser() currentUser: DecodedTokenData,
  ): Promise<SuccessResponse<CardSetResponseDto>> {
    const updatedSet = await this.service.removeCardFromSet(id, cardId);

    return {
      message: `Card removed from ${this.entityName} successfully`,
      data: transformToDto(this.responseDtoClass, updatedSet, currentUser.role),
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id/cards')
  public async getCards(
    @Param('id') id: number,
    @CurrentUser() currentUser: DecodedTokenData,
  ): Promise<SuccessResponse<CardSetResponseDto>> {
    const cardSetWithCards = await this.service.getCardSetWithUserCards(
      id,
      currentUser.userId,
    );

    return {
      message: `${this.entityName} with Cards fetched successfully`,
      data: transformToDto(
        this.responseDtoClass,
        cardSetWithCards,
        currentUser.role,
      ),
    };
  }
}
