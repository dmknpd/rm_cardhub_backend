import { Injectable } from '@nestjs/common';

import { AbstractService } from 'src/common/services/abstract.service';
import { Location } from 'src/database/entities/cards/location.entity';
import { LocationRepository } from '../repositories/location.repository';

@Injectable()
export class LocationService extends AbstractService<
  Location,
  LocationRepository
> {
  constructor(locationRepository: LocationRepository) {
    super(locationRepository, 'Location');
  }
}
