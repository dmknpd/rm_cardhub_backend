import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';

import { TransactionService } from '../services/transaction.service';
import { TransactionResponseDto } from '../dto/transaction-response.dto';
import { transformToDto } from 'src/common/utils/transform-to-dto.utils';
import type { DecodedTokenData } from 'src/user/auth/types/jwt';
import { JwtAuthGuard } from 'src/user/auth/guards/jwt-auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import {
  PaginatedSuccessResponse,
  SuccessResponse,
} from 'src/common/types/success-response';
import { AdminGuard } from 'src/user/auth/guards/admin.guard';

@Controller('transactions')
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) {}

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Get()
  public async getAllPaginated(
    @CurrentUser() currentUser: DecodedTokenData,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
  ): Promise<PaginatedSuccessResponse<TransactionResponseDto>> {
    const skip = (page - 1) * limit;

    const [transactions, total] = await this.transactionService.getAllPaginated(
      skip,
      limit,
    );

    return {
      message: `Transactions fetched successfully`,
      data: transformToDto(
        TransactionResponseDto,
        transactions,
        currentUser.role,
      ),
      pagination: {
        total,
        page,
        totalPages: Math.ceil(total / limit),
        limit,
      },
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get('my')
  public async getAllPaginatedByUser(
    @CurrentUser() currentUser: DecodedTokenData,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
    @Query('sort') sort?: 'ASC' | 'DESC',
  ): Promise<PaginatedSuccessResponse<TransactionResponseDto>> {
    const skip = (page - 1) * limit;

    const [transactions, total] =
      await this.transactionService.getAllPaginatedByUser(
        skip,
        limit,
        currentUser.userId,
        sort,
      );

    return {
      message: `User Transactions fetched successfully`,
      data: transformToDto(
        TransactionResponseDto,
        transactions,
        currentUser.role,
      ),
      pagination: {
        total,
        page,
        totalPages: Math.ceil(total / limit),
        limit,
      },
    };
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Get('my/:id')
  public async getByIdAndUserWithDetails(
    @Param('id') id: number,
    @CurrentUser() currentUser: DecodedTokenData,
  ): Promise<SuccessResponse<TransactionResponseDto>> {
    const transaction = await this.transactionService.getByIdAndUserWithDetails(
      id,
      currentUser.userId,
    );

    return {
      message: `User Transaction fetched successfully`,
      data: transformToDto(
        TransactionResponseDto,
        transaction,
        currentUser.role,
      ),
    };
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Get(':id')
  public async getByIdWithDetails(
    @Param('id') id: number,
    @CurrentUser() currentUser: DecodedTokenData,
  ): Promise<SuccessResponse<TransactionResponseDto>> {
    const transaction = await this.transactionService.getByIdWithDetails(id);

    return {
      message: `Transaction fetched successfully`,
      data: transformToDto(
        TransactionResponseDto,
        transaction,
        currentUser.role,
      ),
    };
  }
}
