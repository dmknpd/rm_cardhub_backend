import { Controller } from '@nestjs/common';

import { AbstractController } from 'src/common/controller/abstract.controller';

import { Transaction } from 'src/database/entities/transactions/transaction.entity';
import { TransactionService } from '../services/transaction.service';
import { TransactionResponseDto } from '../dto/transaction-response.dto';

@Controller('transactions')
export class TransactionController extends AbstractController<
  Transaction,
  TransactionService,
  TransactionResponseDto
> {
  constructor(transactionService: TransactionService) {
    super(transactionService, TransactionResponseDto, 'Transaction');
  }
}
