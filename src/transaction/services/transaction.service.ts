import { Injectable } from '@nestjs/common';

import { AbstractService } from 'src/common/services/abstract.service';

import {
  Transaction,
  TransactionType,
} from 'src/database/entities/transactions/transaction.entity';
import { TransactionRepository } from '../repositories/transaction.repository';

@Injectable()
export class TransactionService extends AbstractService<
  Transaction,
  TransactionRepository
> {
  constructor(transactionRepository: TransactionRepository) {
    super(transactionRepository, 'Transaction');
  }

  public async createAuctionBidTransaction(
    fromUserId: number,
    toUserId: number,
    cp: number,
    auctionId: number,
  ): Promise<Transaction> {
    return this.repository.create({
      type: TransactionType.AUCTION_BID,
      cp,
      fromUser: { id: fromUserId },
      toUser: { id: toUserId },
      auction: { id: auctionId },
    });
  }

  public async createAuctionRefundTransaction(
    fromUserId: number,
    toUserId: number,
    cp: number,
    auctionId: number,
  ): Promise<Transaction> {
    return this.repository.create({
      type: TransactionType.AUCTION_REFUND,
      cp,
      fromUser: { id: fromUserId },
      toUser: { id: toUserId },
      auction: { id: auctionId },
    });
  }

  public async createAuctionPaymentTransaction(
    fromUserId: number,
    toUserId: number,
    cp: number,
    auctionId: number,
  ): Promise<Transaction> {
    return this.repository.create({
      type: TransactionType.AUCTION_PAYMENT,
      cp,
      fromUser: { id: fromUserId },
      toUser: { id: toUserId },
      auction: { id: auctionId },
    });
  }
}
