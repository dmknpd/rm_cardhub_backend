import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { CardSetService } from '../services/card-set.service';

import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { SuccessResponse } from 'src/common/types/success-response';
import { CardSetResponseDto } from '../dto/card-set-response.dto';
import { transformToDto } from 'src/common/utils/transform-to-dto.utils';
import { AdminGuard } from 'src/common/guards/admin.guard';
import { CreateCardSetDto } from '../dto/card-set.dto';
import { AbstractController } from 'src/common/controller/abstract.controller';
import { CardSet } from 'src/database/entities/cards/card_set.entity';
import type { DecodedTokenData } from 'src/user/auth/types/jwt';

@Controller('card-sets')
export class CardSetController extends AbstractController<
  CardSet,
  CardSetService,
  CreateCardSetDto,
  CardSetResponseDto
> {
  constructor(cardSetService: CardSetService) {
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
      message: 'Card Set created successfully',
      data: transformToDto(CardSetResponseDto, newCardSet, tokenData.role),
    };
  }
}
