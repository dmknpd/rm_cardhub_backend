import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { AbstractService } from 'src/common/services/abstract.service';

import {
  Transaction,
  TransactionType,
} from 'src/database/entities/transactions/transaction.entity';
import {
  AuctionTransactionSums,
  TransactionRepository,
} from '../repositories/transaction.repository';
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
    cp: number,
    fromUserId: number,
    auctionId: number,
  ): Promise<Transaction> {
    return this.repository.createTransactionWithManager(manager, {
      type: TransactionType.AUCTION_BID,
      cp,
      fromUserId,
      auctionId,
    });
  }

  public async createAuctionRefundTransactionWithManager(
    manager: EntityManager,
    cp: number,
    toUserId: number,
    auctionId: number,
  ): Promise<Transaction> {
    return this.repository.createTransactionWithManager(manager, {
      type: TransactionType.AUCTION_REFUND,
      cp,
      toUserId,
      auctionId,
    });
  }

  public async createAuctionPaymentTransactionWithManager(
    manager: EntityManager,
    cp: number,
    fromUserId: number,
    toUserId: number,
    auctionId: number,
  ): Promise<Transaction> {
    return this.repository.createTransactionWithManager(manager, {
      type: TransactionType.AUCTION_PAYMENT,
      cp,
      fromUserId,
      toUserId,
      auctionId,
    });
  }

  public async createDepositTransactionWithManager(
    manager: EntityManager,
    cp: number,
    toUserId: number,
  ): Promise<Transaction> {
    return this.repository.createTransactionWithManager(manager, {
      type: TransactionType.DEPOSIT,
      cp,
      toUserId,
    });
  }

  public async getAllPaginatedByUser(
    skip: number,
    take: number,
    userId: number,
    sortBy: 'ASC' | 'DESC' = 'DESC',
  ): Promise<[Transaction[], number]> {
    return this.repository.findAllPaginatedByUser(skip, take, userId, sortBy);
  }

  public async getByIdWithDetails(id: number): Promise<Transaction> {
    return super.getByIdWithDetails(id, ['auction', 'toUser', 'fromUser']);
  }

  public async getByIdAndUserWithDetails(
    id: number,
    userId: number,
  ): Promise<Transaction> {
    const transaction = await super.getByIdWithDetails(id, [
      'auction',
      'toUser',
      'fromUser',
      'payment',
    ]);

    if (
      transaction.fromUser?.id !== userId &&
      transaction.toUser?.id !== userId
    ) {
      throw new ForbiddenException(
        'You do not have access to this transaction.',
      );
    }

    return transaction;
  }

  public async getAuctionTransactionsByUserId(
    userId: number,
  ): Promise<AuctionTransactionSums> {
    const auctionTransactionSums =
      await this.repository.findAuctionTransactionsByUserId(userId);

    if (!auctionTransactionSums) {
      throw new NotFoundException(`${this.entityName}s not found`);
    }

    return {
      total_bids: Number(auctionTransactionSums.total_bids),
      total_refunds: Number(auctionTransactionSums.total_refunds),
      total_payments: Number(auctionTransactionSums.total_payments),
    };
  }
}
