import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';

import { UserService } from '../services/user.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UserResponseDto } from '../dto/user-response.dto';
import {
  PaginatedSuccessResponse,
  SuccessResponse,
} from 'src/common/types/success-response';
import {
  UpdateUserDto,
  UpdateUserPasswordDto,
  UpdateUserRatingDto,
  UpdateUserRoleDto,
} from '../dto/update-user.dto';
import { transformToDto } from 'src/common/utils/transform-to-dto.utils';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { AdminGuard } from 'src/user/auth/guards/admin.guard';
import { User, UserRole } from 'src/database/entities/users/user.entity';
import { OwnerGuard } from '../auth/guards/owner.guard';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  public async getUser(
    @Param('id') id: number,
    @CurrentUser('userId') currentUserId: number,
    @CurrentUser('role') role: UserRole,
  ): Promise<SuccessResponse<UserResponseDto>> {
    const user = await this.userService.getById(id);
    const isOwnProfile = currentUserId === id;

    return {
      message: 'User fetched successfully',
      data: transformToDto(UserResponseDto, user, role, isOwnProfile),
    };
  }

  @UseGuards(JwtAuthGuard, OwnerGuard)
  @Patch(':id')
  public async updateUser(
    @Param('id') id: number,
    @Body() dto: UpdateUserDto,
    @CurrentUser('role') role: UserRole,
  ): Promise<SuccessResponse<UserResponseDto>> {
    const updatedUser = await this.userService.updateUser(id, dto);

    return {
      message: 'User updated successfully',
      data: transformToDto(UserResponseDto, updatedUser, role),
    };
  }

  @UseGuards(JwtAuthGuard, OwnerGuard)
  @Patch(':id/password')
  public async updateUserPassword(
    @Param('id') id: number,
    @Body() dto: UpdateUserPasswordDto,
    @CurrentUser('role') role: UserRole,
  ): Promise<SuccessResponse<UserResponseDto>> {
    const updatedUser = await this.userService.updateUserPassword(id, dto);

    return {
      message: 'User updated successfully',
      data: transformToDto(UserResponseDto, updatedUser, role),
    };
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Patch(':id/role')
  async setRole(
    @Param('id') id: number,
    @Body() dto: UpdateUserRoleDto,
    @CurrentUser('role') role: UserRole,
  ): Promise<SuccessResponse<UserResponseDto>> {
    const updatedUser = await this.userService.setRole(id, dto.role);

    return {
      message: 'User role updated successfully',
      data: transformToDto(UserResponseDto, updatedUser, role),
    };
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Patch(':id/rating')
  async setRating(
    @Param('id') id: number,
    @Body() dto: UpdateUserRatingDto,
    @CurrentUser('role') role: UserRole,
  ): Promise<SuccessResponse<UserResponseDto>> {
    const updatedUser = await this.userService.setRating(id, dto.rating);

    return {
      message: 'User rating updated successfully',
      data: transformToDto(UserResponseDto, updatedUser, role),
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get('me/balance')
  async getUserBalance(
    @CurrentUser('userId') userId: number,
  ): Promise<SuccessResponse<{ balance: number }>> {
    const balance = await this.userService.getUserBalance(userId);

    return {
      message: 'Your balance fetched successfully',
      data: { balance },
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  public async getAllPaginated(
    @CurrentUser('role') role: UserRole,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
    @Query('orderBy') orderBy?: keyof User,
    @Query('orderDir') orderDir: 'ASC' | 'DESC' = 'ASC',
    @Query('search') search?: string,
  ): Promise<PaginatedSuccessResponse<UserResponseDto>> {
    const skip = (page - 1) * limit;

    const [entities, total] = await this.userService.getAllPaginatedWithSearch(
      skip,
      limit,
      search,
      orderBy,
      orderDir,
    );

    return {
      message: 'Users fetched successfully',
      data: transformToDto(UserResponseDto, entities, role),
      pagination: {
        total,
        page,
        totalPages: Math.ceil(total / limit),
        limit,
      },
    };
  }
}
