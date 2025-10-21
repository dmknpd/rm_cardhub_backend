import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { Transaction } from './transaction.entity';

@Entity('payment_methods')
export class PaymentMethod {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  method: string;

  @Column({ type: 'varchar', length: 100 })
  reference: string;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  // --- Relations ---

  //Transaction
  @OneToOne(() => Transaction)
  @JoinColumn({ name: 'transaction_id' })
  transaction: Transaction;
}
