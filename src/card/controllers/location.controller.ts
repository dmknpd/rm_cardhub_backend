import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';

import { AbstractController } from 'src/common/controller/abstract.controller';

import { Location } from 'src/database/entities/cards/location.entity';
import { LocationService } from '../services/locations.service';
import { LocationResponseDto } from '../dto/location/locations-response.dto';
import { JwtAuthGuard } from 'src/user/auth/guards/jwt-auth.guard';
import { AdminGuard } from 'src/user/auth/guards/admin.guard';
import {
  CreateLocationDto,
  UpdateLocationDto,
} from '../dto/location/location.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import type { DecodedTokenData } from 'src/user/auth/types/jwt';
import { SuccessResponse } from 'src/common/types/success-response';
import { transformToDto } from 'src/common/utils/transform-to-dto.utils';

@Controller('locations')
export class LocationController extends AbstractController<
  Location,
  LocationService,
  LocationResponseDto
> {
  constructor(locationService: LocationService) {
    super(locationService, LocationResponseDto, 'Location');
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Post()
  public async create(
    @Body() dto: CreateLocationDto,
    @CurrentUser() tokenData: DecodedTokenData,
  ): Promise<SuccessResponse<LocationResponseDto>> {
    const newLocation = await this.service.createLocation(dto);

    return {
      message: `${this.entityName} created successfully`,
      data: transformToDto(this.responseDtoClass, newLocation, tokenData.role),
    };
  }

  @UseGuards(JwtAuthGuard, AdminGuard)
  @Patch(':id')
  public async update(
    @Param('id') id: number,
    @Body() dto: UpdateLocationDto,
    @CurrentUser() currentUser: DecodedTokenData,
  ): Promise<SuccessResponse<LocationResponseDto>> {
    const updated = await this.service.updateLocation(id, dto);

    return {
      message: `${this.entityName} updated successfully`,
      data: transformToDto(this.responseDtoClass, updated, currentUser.role),
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id/cards')
  public async getCards(
    @Param('id') id: number,
    @CurrentUser() currentUser: DecodedTokenData,
  ): Promise<SuccessResponse<LocationResponseDto>> {
    const locationWithCards = await this.service.getLocationWithCards(id);

    return {
      message: `${this.entityName} with Cards fetched successfully`,
      data: transformToDto(
        this.responseDtoClass,
        locationWithCards,
        currentUser.role,
      ),
    };
  }
}
