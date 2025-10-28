import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToOne,
} from 'typeorm';
import { User } from '../users/user.entity';
import { Auction } from '../auctions/auction.entity';
import { Payment } from './payment_method.entity';

export enum TransactionType {
  DEPOSIT = 'deposit',
  AUCTION_BID = 'auction_bid',
  AUCTION_REFUND = 'auction_refund',
  AUCTION_PAYMENT = 'auction_payment',
}

@Entity('transactions')
export class Transaction {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer' })
  cp: number;

  @Column({
    type: 'enum',
    enum: TransactionType,
  })
  type: TransactionType;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  // --- Relations ---

  //User
  @ManyToOne(() => User, (user) => user.sentTransactions, { nullable: true })
  @JoinColumn({ name: 'from_user_id' })
  fromUser: User;

  @ManyToOne(() => User, (user) => user.receivedTransactions)
  @JoinColumn({ name: 'to_user_id' })
  toUser: User;

  //Auction
  @ManyToOne(() => Auction, { nullable: true })
  @JoinColumn({ name: 'auction_id' })
  auction: Auction;

  //Payment
  @OneToOne(() => Payment, (payment) => payment.transaction, { nullable: true })
  payment: Payment;
}
