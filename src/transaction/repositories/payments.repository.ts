import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';

import { AbstractRepository } from 'src/common/repositories/abstract.repository';

import {
  Payment,
  PaymentMethod,
  PaymentStatus,
} from 'src/database/entities/transactions/payment_method.entity';
import { TransactionType } from 'src/database/entities/transactions/transaction.entity';

interface CompletedPaymentsSum {
  total_deposit: number;
}

@Injectable()
export class PaymentRepository extends AbstractRepository<Payment> {
  constructor(
    @InjectRepository(Payment)
    repository: Repository<Payment>,
  ) {
    super(repository);
  }

  public async createPayment(
    method: PaymentMethod,
    amount: number,
    reference: string,
    checkoutUrl: string,
  ) {
    return this.create({
      method,
      amount,
      reference,
      checkoutUrl,
    });
  }

  public async createPaymentWithManager(
    manager: EntityManager,
    method: PaymentMethod,
    amount: number,
    reference: string,
    checkoutUrl: string,
    transactionId: number,
  ) {
    const payment = manager.create(Payment, {
      method,
      amount,
      reference,
      checkoutUrl,
      transaction: { id: transactionId },
    });

    return manager.save(payment);
  }

  public async findByReference(
    reference: string,
    relations?: string[],
  ): Promise<Payment | null> {
    return this.repository.findOne({
      where: { reference },
      relations,
    });
  }

  public async updateStatusByReference(
    reference: string,
    status: PaymentStatus,
  ): Promise<Payment | null> {
    await this.repository.update({ reference }, { status });

    return this.findOne({ reference });
  }

  public async findCompletedDepositsByUserId(
    userId: number,
  ): Promise<CompletedPaymentsSum | undefined> {
    return this.repository.manager
      .getRepository(Payment)
      .createQueryBuilder('payment')
      .innerJoin('payment.transaction', 'transaction')
      .where('transaction.to_user_id = :userId', { userId })
      .andWhere('transaction.type = :type', { type: TransactionType.DEPOSIT })
      .andWhere('payment.status = :status', { status: PaymentStatus.COMPLETED })
      .select('SUM(transaction.cp)', 'total_deposit')
      .getRawOne();
  }
}
