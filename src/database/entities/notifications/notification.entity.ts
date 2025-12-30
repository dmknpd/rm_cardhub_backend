import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../users/user.entity';

export enum NotificationType {
  CARD_ACQUIRED = 'cardAcquired',
  CARD_REMOVED = 'cardRemoved',
  CARD_SET_COMPLETED = 'cardSetCompleted',
  CARD_SET_BROKEN = 'cardSetBroken',
  AUCTION_ENDED = 'auctionEnded',
  AUCTION_CANCELED = 'auctionCanceled',
  BID_OUTBID = 'bidOutbid',
  BID_REFUND = 'bidRefund',
}

@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'enum', enum: NotificationType })
  type: NotificationType;

  @Column({ type: 'jsonb', nullable: true })
  payload: Record<string, string | number>;

  @Column({ type: 'boolean', default: false })
  isRead: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  // --- Relations ---

  //User
  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({ name: 'user_id' })
  user: User;
}
