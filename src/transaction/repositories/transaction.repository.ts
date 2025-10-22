import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';

import { AbstractRepository } from 'src/common/repositories/abstract.repository';
import {
  Transaction,
  TransactionType,
} from 'src/database/entities/transactions/transaction.entity';

@Injectable()
export class TransactionRepository extends AbstractRepository<Transaction> {
  constructor(
    @InjectRepository(Transaction)
    repository: Repository<Transaction>,
  ) {
    super(repository);
  }

  public async createTransactionWithManager(
    manager: EntityManager,
    type: TransactionType,
    cp: number,
    fromUserId: number,
    toUserId: number,
    auctionId: number,
  ): Promise<Transaction> {
    const transaction = manager.create(Transaction, {
      type,
      cp,
      fromUser: { id: fromUserId },
      toUser: { id: toUserId },
      auction: { id: auctionId },
    });

    return manager.save(transaction);
  }
}
