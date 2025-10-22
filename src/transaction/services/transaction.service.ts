import { Injectable } from '@nestjs/common';

import { AbstractService } from 'src/common/services/abstract.service';

import {
  Transaction,
  TransactionType,
} from 'src/database/entities/transactions/transaction.entity';
import { TransactionRepository } from '../repositories/transaction.repository';
import { EntityManager } from 'typeorm';

@Injectable()
export class TransactionService extends AbstractService<
  Transaction,
  TransactionRepository
> {
  constructor(transactionRepository: TransactionRepository) {
    super(transactionRepository, 'Transaction');
  }

  public async createAuctionBidTransactionWithManager(
    manager: EntityManager,
    fromUserId: number,
    toUserId: number,
    cp: number,
    auctionId: number,
  ): Promise<Transaction> {
    return this.repository.createTransactionWithManager(
      manager,
      TransactionType.AUCTION_BID,
      cp,
      fromUserId,
      toUserId,
      auctionId,
    );
  }

  public async createAuctionRefundTransactionWithManager(
    manager: EntityManager,
    fromUserId: number,
    toUserId: number,
    cp: number,
    auctionId: number,
  ): Promise<Transaction> {
    return this.repository.createTransactionWithManager(
      manager,
      TransactionType.AUCTION_REFUND,
      cp,
      fromUserId,
      toUserId,
      auctionId,
    );
  }

  public async createAuctionPaymentTransactionWithManager(
    manager: EntityManager,
    fromUserId: number,
    toUserId: number,
    cp: number,
    auctionId: number,
  ): Promise<Transaction> {
    return this.repository.createTransactionWithManager(
      manager,
      TransactionType.AUCTION_PAYMENT,
      cp,
      fromUserId,
      toUserId,
      auctionId,
    );
  }
}
