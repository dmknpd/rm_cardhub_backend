import { Controller } from '@nestjs/common';

import { AbstractController } from 'src/common/controller/abstract.controller';

import { Location } from 'src/database/entities/cards/location.entity';
import { LocationService } from '../services/locations.service';
import { LocationResponseDto } from '../dto/locations-respinse.dto';

@Controller('locations')
export class LocationController extends AbstractController<
  Location,
  LocationService,
  LocationResponseDto
> {
  constructor(locationService: LocationService) {
    super(locationService, LocationResponseDto, 'Location');
  }

  // @UseGuards(JwtAuthGuard, AdminGuard)
  // @Post()
  // public async create(
  //   @Body() dto: CreateCardSetDto,
  //   @CurrentUser() tokenData: DecodedTokenData,
  // ): Promise<SuccessResponse<CardSetResponseDto>> {
  //   const newCardSet = await this.service.createCardSet(dto);

  //   return {
  //     message: `${this.entityName} created successfully`,
  //     data: transformToDto(CardSetResponseDto, newCardSet, tokenData.role),
  //   };
  // }

  // @UseGuards(JwtAuthGuard, AdminGuard)
  // @Patch(':id')
  // public async update(
  //   @Param('id') id: number,
  //   @Body() dto: UpdateCardSetDto,
  //   @CurrentUser() currentUser: DecodedTokenData,
  // ): Promise<SuccessResponse<CardSetResponseDto>> {
  //   const updated = await this.service.updateCardSet(id, dto);

  //   return {
  //     message: `${this.entityName} updated successfully`,
  //     data: transformToDto(this.responseDtoClass, updated, currentUser.role),
  //   };
  // }
}
