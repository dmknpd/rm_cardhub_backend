import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Auction } from './auction.entity';
import { User } from '../users/user.entity';

@Entity('bids')
export class Bid {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer' })
  amount: number;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  // --- Relations ---

  //User
  @ManyToOne(() => User, (user) => user.bids, { nullable: false })
  @JoinColumn({ name: 'user_id' })
  user: User;

  //Auction
  @ManyToOne(() => Auction, (auction) => auction.bids, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'auction_id' })
  auction: Auction;
}
