import { Injectable } from '@nestjs/common';

import { AbstractService } from 'src/common/services/abstract.service';
import { Location } from 'src/database/entities/cards/location.entity';
import { LocationRepository } from '../repositories/location.repository';
import {
  CreateLocationDto,
  UpdateLocationDto,
} from '../dto/location/location.dto';
import { AlreadyExistsException } from 'src/common/exceptions/already-exist.exception';

@Injectable()
export class LocationService extends AbstractService<
  Location,
  LocationRepository
> {
  constructor(locationRepository: LocationRepository) {
    super(locationRepository, 'Location', 'name');
  }

  public async createLocation(dto: CreateLocationDto): Promise<Location> {
    const { name, type, dimension } = dto;

    const existingLocation = await this.isExists({ name });

    if (existingLocation) {
      throw new AlreadyExistsException(this.entityName, 'name');
    }

    const location = await this.create({
      name,
      type,
      dimension,
    });

    return location;
  }

  public async updateLocation(
    id: number,
    dto: UpdateLocationDto,
  ): Promise<Location | null> {
    const { name } = dto;

    const location = await this.getById(id);

    if (name && name !== location.name) {
      const existingName = await this.isExists({ name });

      if (existingName) {
        throw new AlreadyExistsException(this.entityName, 'name');
      }
    }

    return this.update(id, dto);
  }

  public async getLocationWithCards(id: number): Promise<Location> {
    return this.getById(id, ['cards']);
  }
}
