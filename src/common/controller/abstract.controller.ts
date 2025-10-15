import {
  Body,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ObjectLiteral, DeepPartial } from 'typeorm';

import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { AdminGuard } from 'src/common/guards/admin.guard';
import {
  PaginatedSuccessResponse,
  SuccessResponse,
} from 'src/common/types/success-response';
import { AbstractService } from '../services/abstract.service';
import { transformToDto } from 'src/common/utils/transform-to-dto.utils';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { AbstractRepository } from '../repositories/abstract.repository';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity.js';
import type { DecodedTokenData } from 'src/user/auth/types/jwt';

export abstract class AbstractController<
  Entity extends ObjectLiteral,
  Service extends AbstractService<Entity, AbstractRepository<Entity>>,
  CreateDto extends DeepPartial<Entity> & QueryDeepPartialEntity<Entity>,
  ResponseDto,
> {
  protected constructor(
    protected readonly service: Service,
    protected readonly responseDtoClass: new () => ResponseDto,
    protected readonly entityName: string,
  ) {}

  // --- Create ---
  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post()
  public async create(
    @Body() dto: CreateDto,
    @CurrentUser() currentUser: DecodedTokenData,
  ): Promise<SuccessResponse<ResponseDto>> {
    const entity = await this.service.create(dto);

    return {
      message: `${this.entityName} created successfully`,
      data: transformToDto(this.responseDtoClass, entity, currentUser.role),
    };
  }

  // --- Get All Paginated ---
  @UseGuards(JwtAuthGuard)
  @Get()
  public async getAllPaginated(
    @CurrentUser() currentUser: DecodedTokenData,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
  ): Promise<PaginatedSuccessResponse<ResponseDto>> {
    const skip = (page - 1) * limit;

    const [entities, total] = await this.service.getAllPaginated(skip, limit);

    return {
      message: `${this.entityName}s fetched successfully`,
      data: transformToDto(this.responseDtoClass, entities, currentUser.role),
      pagination: {
        total,
        page,
        totalPages: Math.ceil(total / limit),
        limit,
      },
    };
  }

  // --- Get By Id ---
  @UseGuards(JwtAuthGuard)
  @Get(':id')
  public async getById(
    @Param('id') id: Entity['id'],
    @CurrentUser() currentUser: DecodedTokenData,
  ): Promise<SuccessResponse<ResponseDto>> {
    const entity = await this.service.getById(id);

    return {
      message: `${this.entityName} fetched successfully`,
      data: transformToDto(this.responseDtoClass, entity, currentUser.role),
    };
  }

  // --- Update ---
  @UseGuards(JwtAuthGuard, AdminGuard)
  @Patch(':id')
  public async update(
    @Param('id') id: Entity['id'],
    @Body() dto: CreateDto,
    @CurrentUser() currentUser: DecodedTokenData,
  ): Promise<SuccessResponse<ResponseDto>> {
    const updated = await this.service.update(id, dto);

    return {
      message: `${this.entityName} updated successfully`,
      data: transformToDto(this.responseDtoClass, updated, currentUser.role),
    };
  }

  // --- Delete ---
  @UseGuards(JwtAuthGuard, AdminGuard)
  @Delete(':id')
  public async delete(@Param('id') id: Entity['id']): Promise<SuccessResponse> {
    await this.service.deleteById(id);

    return {
      message: `${this.entityName} deleted successfully`,
    };
  }
}
