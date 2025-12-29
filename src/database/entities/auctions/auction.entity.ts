import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { UserCard } from '../users/user_card.entity';
import { User } from '../users/user.entity';
import { Bid } from './bid.entity';

@Entity('auctions')
export class Auction {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer' })
  start_price: number;

  @Column({ type: 'integer' })
  min_bid_step: number;

  @Column({ type: 'integer', nullable: true })
  max_bid: number;

  @Column({ type: 'integer', default: 3600 })
  min_duration_seconds: number;

  @Column({ type: 'integer', default: 60 })
  extension_seconds: number;

  @Column({ type: 'timestamptz' })
  end_time: Date;

  @Column({ type: 'boolean', default: true })
  active: boolean;

  @Column({ type: 'boolean', default: false })
  canceled: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updated_at: Date;

  // --- Relations ---

  //User
  @ManyToOne(() => User, (user) => user.auctions, { nullable: false })
  @JoinColumn({ name: 'created_by' })
  createdBy: User;

  //UserCard
  @ManyToOne(() => UserCard, (userCard) => userCard.auctions, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_card_id' })
  userCard: UserCard;

  //Bid
  @OneToMany(() => Bid, (bid) => bid.auction)
  bids: Bid[];
}
