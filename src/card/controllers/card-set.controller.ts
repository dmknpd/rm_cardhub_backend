import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { CardSetService } from '../services/card-set.service';

import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { UserRole } from 'src/database/entities/users/user.entity';
import { SuccessResponse } from 'src/common/types/success-response';
import { CardSetResponseDto } from '../dto/card-set-response.dto';
import { transformToDto } from 'src/common/utils/transform-to-dto.utils';
import { AdminGuard } from 'src/common/guards/admin.guard';
import { CreateCardSetDto } from '../dto/card-set.dto';

@Controller('card-sets')
export class CardSetController {
  constructor(private cardSetService: CardSetService) {}

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post()
  public async createCardSet(
    @Body() dto: CreateCardSetDto,
    @CurrentUser('role') role: UserRole,
  ): Promise<SuccessResponse<CardSetResponseDto>> {
    const newCardSet = await this.cardSetService.createCardSet(dto);

    return {
      message: 'Card Set created successfully',
      data: transformToDto(CardSetResponseDto, newCardSet, role),
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  public async getAllCardSets(
    @CurrentUser('role') role: UserRole,
  ): Promise<SuccessResponse<CardSetResponseDto>> {
    const cardSets = await this.cardSetService.getAll();

    return {
      message: 'Card Sets fetched successfully',
      data: transformToDto(CardSetResponseDto, cardSets, role),
    };
  }
}
