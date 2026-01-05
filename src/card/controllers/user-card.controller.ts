import {
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';

import { JwtAuthGuard } from 'src/user/auth/guards/jwt-auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import {
  PaginatedSuccessResponse,
  SuccessResponse,
} from 'src/common/types/success-response';
import { transformToDto } from 'src/common/utils/transform-to-dto.utils';
import { AdminGuard } from 'src/user/auth/guards/admin.guard';
import { UserCardService } from '../services/user-card.service';
import { UserRole } from 'src/database/entities/users/user.entity';
import { UserCardResponseDto } from '../dto/user-card/user-card-response.dto';
import type { DecodedTokenData } from 'src/user/auth/types/jwt';
import { UserService } from 'src/user/services/user.service';
import { UserResponseDto } from 'src/user/dto/user-response.dto';
import { Card } from 'src/database/entities/cards/card.entity';
import { UserCard } from 'src/database/entities/users/user_card.entity';
import { UserCardsStats } from '../types/user-card-stats.type';

@Controller('users/:userId/cards')
export class UserCardController {
  constructor(
    private readonly userCardService: UserCardService,
    private readonly userService: UserService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Get('stats')
  public async getUserCardsStats(
    @Param('userId') userId: number,
  ): Promise<SuccessResponse<UserCardsStats>> {
    const userCardStats = await this.userCardService.getUserCardsStats(userId);

    return {
      message: `User Card stats fetched successfully`,
      data: userCardStats,
    };
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post(':cardId')
  public async addCardToUser(
    @Param('userId') userId: number,
    @Param('cardId') cardId: number,
    @CurrentUser('role') role: UserRole,
  ): Promise<SuccessResponse<UserCardResponseDto>> {
    const userCardId = await this.userCardService.addCardToUser(userId, cardId);

    return {
      message: `Card added to User successfully`,
      data: transformToDto(UserCardResponseDto, userCardId, role),
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  public async getUserCardsPaginated(
    @Param('userId') userId: number,
    @CurrentUser('role') role: UserRole,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
    @Query('sortBy') sortBy?: keyof UserCard | keyof Card,
    @Query('sortDir') sortDir: 'ASC' | 'DESC' = 'DESC',
    @Query('search') search?: string,
    @Query('filters') filters?: string,
  ): Promise<
    PaginatedSuccessResponse<{
      userCards: UserCardResponseDto;
      user: UserResponseDto;
    }>
  > {
    const skip = (page - 1) * limit;

    const [userCards, total] = await this.userCardService.getUserCardsPaginated(
      userId,
      skip,
      limit,
      search,
      sortBy,
      sortDir,
      filters,
    );

    const user = await this.userService.getById(userId);

    return {
      message: 'User Cards fetched successfully',
      data: {
        userCards: transformToDto(UserCardResponseDto, userCards, role),
        user: transformToDto(UserResponseDto, user, role),
      },
      pagination: {
        total,
        page,
        totalPages: Math.ceil(total / limit),
        limit,
      },
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get(':userCardId')
  public async getUserCardById(
    @Param('userId') userId: number,
    @Param('userCardId') userCardId: number,
    @CurrentUser() currentUser: DecodedTokenData,
  ): Promise<SuccessResponse<UserCardResponseDto>> {
    const userCard = await this.userCardService.getUserCardWithCard(
      userId,
      userCardId,
    );

    return {
      message: `User Card fetched successfully`,
      data: transformToDto(UserCardResponseDto, userCard, currentUser.role),
    };
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Delete(':userCardId')
  public async removeCardFromUser(
    @Param('userId') userId: number,
    @Param('userCardId') userCardId: number,
  ): Promise<SuccessResponse> {
    await this.userCardService.removeUserCard(userId, userCardId);

    return {
      message: `Card removed from User successfully`,
    };
  }
}
