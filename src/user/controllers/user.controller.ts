import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  UseGuards,
} from '@nestjs/common';

import { UserService } from '../services/user.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UserResponseDto } from '../dto/user-response.dto';
import { plainToInstance } from 'class-transformer';
import { SuccessResponse } from 'src/common/types/success-response';
import { UpdateUserDto } from '../dto/update-user.dto';
import { UpdateUserRoleDto } from '../dto/update-user-role.dto';

@Controller('users')
export class UserController {
  constructor(private userService: UserService) {}

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  public async getUser(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<SuccessResponse<UserResponseDto>> {
    const user = await this.userService.getById(id);

    return {
      message: 'User fetched successfully',
      data: plainToInstance(UserResponseDto, user),
    };
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  public async updateUser(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUserDto,
  ): Promise<SuccessResponse<UserResponseDto>> {
    const updatedUser = await this.userService.updateUser(
      id,
      dto.login,
      dto.email,
      dto.password,
    );

    return {
      message: 'User updated successfully',
      data: plainToInstance(UserResponseDto, updatedUser),
    };
  }

  //TODO: role guard
  @UseGuards(JwtAuthGuard)
  @Patch(':id/role')
  async setRole(
    @Param('id', ParseIntPipe) id: number,
    @Body('role') dto: UpdateUserRoleDto,
  ): Promise<SuccessResponse<UserResponseDto>> {
    const updatedUser = await this.userService.setRole(id, dto.role);

    return {
      message: 'User role updated successfully',
      data: plainToInstance(UserResponseDto, updatedUser),
    };
  }
}
