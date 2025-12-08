import { Injectable, NotFoundException } from '@nestjs/common';

import { AbstractService } from 'src/common/services/abstract.service';
import { AlreadyExistsException } from 'src/common/exceptions/already-exist.exception';
import { Episode } from 'src/database/entities/cards/episode.entity';
import { EpisodeRepository } from '../repositories/episode.repository';
import { CreateEpisodeDto, UpdateEpisodeDto } from '../dto/episode/episode.dto';

@Injectable()
export class EpisodeService extends AbstractService<
  Episode,
  EpisodeRepository
> {
  constructor(episodeRepository: EpisodeRepository) {
    super(episodeRepository, 'Episode', 'episode');
  }

  public async createEpisode(dto: CreateEpisodeDto): Promise<Episode> {
    const { name, air_date, episode } = dto;

    const existingLocation = await this.isExists({ episode });

    if (existingLocation) {
      throw new AlreadyExistsException(this.entityName, 'episode');
    }

    const newEpisode = await this.create({
      name,
      air_date,
      episode,
    });

    return newEpisode;
  }

  public async updateEpisode(
    id: number,
    dto: UpdateEpisodeDto,
  ): Promise<Episode | null> {
    const { episode } = dto;

    const episodeForUpdate = await this.getById(id);

    if (episode && episode !== episodeForUpdate.episode) {
      const existingName = await this.isExists({ episode });

      if (existingName) {
        throw new AlreadyExistsException(this.entityName, 'episode');
      }
    }

    return this.update(id, dto);
  }

  public async getEpisodeWithCards(id: number): Promise<Episode> {
    return this.getById(id, ['cards']);
  }

  public async getEpisodesByIds(ids: number[]): Promise<Episode[]> {
    const episodes = await this.repository.findByIds(ids);

    if (episodes.length !== ids.length) {
      throw new NotFoundException('Some episodes not found');
    }
    return episodes;
  }
}
