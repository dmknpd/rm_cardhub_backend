import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

import { AbstractRepository } from 'src/common/repositories/abstract.repository';
import { Episode } from 'src/database/entities/cards/episode.entity';

@Injectable()
export class EpisodeRepository extends AbstractRepository<Episode> {
  constructor(
    @InjectRepository(Episode)
    repository: Repository<Episode>,
  ) {
    super(repository);
  }

  public async findByIds(ids: number[]): Promise<Episode[]> {
    return this.repository.findBy({ id: In(ids) });
  }
}
