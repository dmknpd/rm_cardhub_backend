import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';

import { AbstractRepository } from 'src/common/repositories/abstract.repository';
import {
  Transaction,
  TransactionType,
} from 'src/database/entities/transactions/transaction.entity';

interface CreateTransactionParams {
  type: TransactionType;
  cp: number;
  fromUserId?: number;
  toUserId?: number;
  auctionId?: number;
}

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
    params: CreateTransactionParams,
  ): Promise<Transaction> {
    const transaction = manager.create(Transaction, {
      type: params.type,
      cp: params.cp,
      fromUser: params.fromUserId ? { id: params.fromUserId } : undefined,
      toUser: params.toUserId ? { id: params.toUserId } : undefined,
      auction: params.auctionId ? { id: params.auctionId } : undefined,
    });

    return manager.save(transaction);
  }
}
