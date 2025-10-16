import { Controller, Get, Param, Post, Query, UseGuards } from '@nestjs/common';

import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import {
  PaginatedSuccessResponse,
  SuccessResponse,
} from 'src/common/types/success-response';
import { transformToDto } from 'src/common/utils/transform-to-dto.utils';
import { AdminGuard } from 'src/common/guards/admin.guard';
import { UserCardService } from '../services/user-card.service';
import { UserRole } from 'src/database/entities/users/user.entity';
import { UserCardResponseDto } from '../dto/user-card-response.dto';

@Controller('users/:userId/cards')
export class UserCardController {
  constructor(private readonly userCardService: UserCardService) {}

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post(':cardId')
  public async addCardToUser(
    @Param('userId') userId: number,
    @Param('cardId') cardId: number,
    @CurrentUser('role') role: UserRole,
  ): Promise<SuccessResponse<UserCardResponseDto>> {
    const userCardId = await this.userCardService.addCardToUser(userId, cardId);

    return {
      message: `Card ${cardId} added to User ${userId} successfully`,
      data: transformToDto(UserCardResponseDto, userCardId, role),
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  public async getCards(
    @Param('userId') userId: number,
    @CurrentUser('role') role: UserRole,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ): Promise<PaginatedSuccessResponse<UserCardResponseDto>> {
    const skip = (page - 1) * limit;

    const [userCards, total] = await this.userCardService.getUserCardsPaginated(
      userId,
      skip,
      limit,
    );

    return {
      message: 'User cards fetched successfully',
      data: transformToDto(UserCardResponseDto, userCards, role),
      pagination: {
        total,
        page,
        totalPages: Math.ceil(total / limit),
        limit,
      },
    };
  }
}
