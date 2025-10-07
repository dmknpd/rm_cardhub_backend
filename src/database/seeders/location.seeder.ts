import { Repository } from 'typeorm';
import { Location } from '../entities/cards/location.entity';
import { AbstractApiSeeder } from './abstract-api.seeder';
import { RMLocation } from './types/rmApiResponse';

export default class LocationSeeder extends AbstractApiSeeder<
  RMLocation,
  Location
> {
  protected repository: Repository<Location> =
    this.dataSource.getRepository(Location);
  protected apiEndpoint = '/location';

  protected transformToEntity(data: RMLocation): Location {
    const entity = new Location();
    entity.name = data.name;
    entity.type = data.type;
    entity.dimension = data.dimension;
    entity.url = data.url;
    return entity;
  }
}
