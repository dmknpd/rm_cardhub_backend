import { Controller, Get, UseGuards } from '@nestjs/common';
import { CardSetService } from '../services/card-set.service';

import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { UserRole } from 'src/database/entities/users/user.entity';
import { SuccessResponse } from 'src/common/types/success-response';
import { CardSetResponseDto } from '../dto/card-sets-response.dto';
import { transformToDto } from 'src/common/utils/transform-to-dto.utils';

@Controller('card-sets')
export class CardSetController {
  constructor(private cardSetService: CardSetService) {}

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
