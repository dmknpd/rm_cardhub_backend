import { Controller, Param, Post, UseGuards } from '@nestjs/common';

import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { SuccessResponse } from 'src/common/types/success-response';
import { transformToDto } from 'src/common/utils/transform-to-dto.utils';
import { AdminGuard } from 'src/common/guards/admin.guard';
import { UserCardService } from '../services/user-card.service';
import { UserRole } from 'src/database/entities/users/user.entity';
import { UserCardResponseDto } from '../dto/user-card-response.dto';

@Controller('user-cards')
export class UserCardController {
  constructor(private readonly userCardService: UserCardService) {}

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post(':userId/:cardId')
  public async addCardToUser(
    @Param('userId') userId: number,
    @Param('cardId') cardId: number,
    @CurrentUser('role') role: UserRole,
  ): Promise<SuccessResponse<UserCardResponseDto>> {
    const userCardId = await this.userCardService.addCardToUser(userId, cardId);

    return {
      message: `Card ${cardId} successfully added to User ${userId}`,
      data: transformToDto(UserCardResponseDto, userCardId, role),
    };
  }
}
