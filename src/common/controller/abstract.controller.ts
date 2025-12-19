import { Delete, Get, Param, Query, UseGuards } from '@nestjs/common';
import { FindOptionsWhere, ObjectLiteral } from 'typeorm';

import { JwtAuthGuard } from 'src/user/auth/guards/jwt-auth.guard';
import { AdminGuard } from 'src/user/auth/guards/admin.guard';
import {
  PaginatedSuccessResponse,
  SuccessResponse,
} from 'src/common/types/success-response';
import { AbstractService } from '../services/abstract.service';
import { transformToDto } from 'src/common/utils/transform-to-dto.utils';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { AbstractRepository } from '../repositories/abstract.repository';
import type { DecodedTokenData } from 'src/user/auth/types/jwt';

export abstract class AbstractController<
  Entity extends ObjectLiteral,
  Service extends AbstractService<Entity, AbstractRepository<Entity>>,
  ResponseDto,
> {
  protected constructor(
    protected readonly service: Service,
    protected readonly responseDtoClass: new () => ResponseDto,
    protected readonly entityName: string,
  ) {}

  // --- Get All Paginated ---
  @UseGuards(JwtAuthGuard)
  @Get()
  public async getAllPaginated(
    @CurrentUser() currentUser: DecodedTokenData,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 20,
    @Query('sortBy') sortBy?: keyof Entity,
    @Query('sortDir') sortDir: 'ASC' | 'DESC' = 'DESC',
    @Query('search') search?: string,
    @Query('filters') filters?: string,
  ): Promise<PaginatedSuccessResponse<ResponseDto>> {
    const skip = (page - 1) * limit;

    let additionalFilters: FindOptionsWhere<Entity> | undefined;
    if (filters) {
      try {
        additionalFilters = JSON.parse(filters) as FindOptionsWhere<Entity>;
      } catch {
        additionalFilters = undefined;
      }
    }

    const [entities, total] = await this.service.getAllPaginatedWithSearch(
      skip,
      limit,
      search,
      sortBy,
      sortDir,
      additionalFilters,
    );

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
  public async getByIdWithDetails(
    @Param('id') id: Entity['id'],
    @CurrentUser() currentUser: DecodedTokenData,
  ): Promise<SuccessResponse<ResponseDto>> {
    const entity = await this.service.getByIdWithDetails(id);

    return {
      message: `${this.entityName} fetched successfully`,
      data: transformToDto(this.responseDtoClass, entity, currentUser.role),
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
