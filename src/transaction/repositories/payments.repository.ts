import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, Repository } from 'typeorm';

import { AbstractRepository } from 'src/common/repositories/abstract.repository';
import { Transaction } from 'src/database/entities/transactions/transaction.entity';
import {
  Payment,
  PaymentMethod,
  PaymentStatus,
} from 'src/database/entities/transactions/payment_method.entity';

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

  public async updateStatusAndTransaction(
    manager: EntityManager,
    id: number,
    status: PaymentStatus,
    transaction: Transaction,
  ): Promise<Payment | null> {
    await manager.update(Payment, id, { status, transaction });

    return manager.findOneBy(Payment, { id });
  }
}
