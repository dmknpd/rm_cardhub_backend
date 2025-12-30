import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AbstractRepository } from 'src/common/repositories/abstract.repository';
import { Notification } from 'src/database/entities/notifications/notification.entity';

@Injectable()
export class NotificationRepository extends AbstractRepository<Notification> {
  constructor(
    @InjectRepository(Notification)
    repository: Repository<Notification>,
  ) {
    super(repository);
  }

  public async findAllByUserPaginated(
    userId: number,
    skip: number,
    take: number,
  ): Promise<[Notification[], number]> {
    return this.findAllAndCountWithFilterAndOrder(
      skip,
      take,
      { user: { id: userId } },
      { created_at: 'DESC' },
    );
  }
}
