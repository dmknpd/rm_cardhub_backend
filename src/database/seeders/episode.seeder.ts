import { Repository } from 'typeorm';
import { Episode } from '../entities/cards/episode.entity';
import { AbstractApiSeeder } from './abstract-api.seeder';
import { RMEpisode } from './types/rmApiResponse';

export default class EpisodeSeeder extends AbstractApiSeeder<
  RMEpisode,
  Episode
> {
  protected repository: Repository<Episode> =
    this.dataSource.getRepository(Episode);
  protected apiEndpoint = '/episode';

  protected transformToEntity(data: RMEpisode): Episode {
    const entity = new Episode();
    entity.name = data.name;
    entity.air_date = new Date(data.air_date);
    entity.episode = data.episode;
    entity.url = data.url;
    return entity;
  }
}
