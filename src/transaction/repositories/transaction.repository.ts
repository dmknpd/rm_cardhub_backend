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

export interface AuctionTransactionSums {
  total_bids: number;
  total_refunds: number;
  total_payments: number;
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

  public async findAllPaginatedByUser(
    skip: number,
    take: number,
    userId: number,
    order: 'ASC' | 'DESC' = 'DESC',
  ): Promise<[Transaction[], number]> {
    const where = [{ fromUser: { id: userId } }, { toUser: { id: userId } }];

    return this.findAllAndCountWithFilterAndOrder(
      skip,
      take,
      where,
      {
        created_at: order,
      },
      ['fromUser', 'toUser', 'auction', 'payment'],
    );
  }

  public async findAuctionTransactionsByUserId(
    userId: number,
  ): Promise<AuctionTransactionSums | undefined> {
    return this.repository.manager
      .getRepository(Transaction)
      .createQueryBuilder('transaction')
      .select([
        `SUM(CASE WHEN transaction.type = :bidType AND transaction.from_user_id = :userId THEN transaction.cp ELSE 0 END) AS total_bids`,
        `SUM(CASE WHEN transaction.type = :refundType AND transaction.to_user_id = :userId THEN transaction.cp ELSE 0 END) AS total_refunds`,
        `SUM(CASE WHEN transaction.type = :paymentType AND transaction.to_user_id  = :userId THEN transaction.cp ELSE 0 END) AS total_payments`,
      ])
      .setParameters({
        userId,
        bidType: TransactionType.AUCTION_BID,
        refundType: TransactionType.AUCTION_REFUND,
        paymentType: TransactionType.AUCTION_PAYMENT,
      })
      .getRawOne();
  }
}
