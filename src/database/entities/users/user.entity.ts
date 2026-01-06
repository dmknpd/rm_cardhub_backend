import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { Card } from '../cards/card.entity';
import { Message } from '../chats/message.entity';
import { Auction } from '../auctions/auction.entity';
import { Bid } from '../auctions/bid.entity';
import { Transaction } from '../transactions/transaction.entity';
import { UserCard } from './user_card.entity';
import { Chat } from '../chats/chat.entity';
import { UserRefreshToken } from './user_refresh_token.entity';

export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 50, unique: true })
  login: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  password: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  email: string;

  @Column({ type: 'varchar', nullable: true, unique: true })
  googleId: string;

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.USER,
  })
  role: UserRole;

  @Column({ type: 'integer', default: 0 })
  rating: number;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  last_visit_date: Date;

  @Column({ default: false })
  confirmed: boolean;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updated_at: Date;

  // --- Relations ---

  //Card
  @OneToMany(() => UserCard, (userCard) => userCard.user)
  userCards: UserCard[];

  @OneToMany(() => Card, (card) => card.createdBy)
  createdCards: Card[];

  @ManyToMany(() => Card, (card) => card.trackedByUsers)
  @JoinTable({
    name: 'users_tracked_cards',
    joinColumn: { name: 'user_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'card_id', referencedColumnName: 'id' },
  })
  trackedCards: Card[];

  //Auction
  @OneToMany(() => Auction, (auction) => auction.createdBy)
  auctions: Auction[];

  //Bid
  @OneToMany(() => Bid, (bid) => bid.user)
  bids: Bid[];

  //Transaction
  @OneToMany(() => Transaction, (transaction) => transaction.fromUser)
  sentTransactions: Transaction[];

  @OneToMany(() => Transaction, (transaction) => transaction.toUser)
  receivedTransactions: Transaction[];

  //Chat
  @ManyToMany(() => Chat, (chat) => chat.users)
  @JoinTable({
    name: 'users_chats',
    joinColumn: { name: 'user_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'chat_id', referencedColumnName: 'id' },
  })
  chats: Chat[];

  //Message
  @OneToMany(() => Message, (message) => message.sender)
  messages: Message[];

  //Refresh token
  @OneToMany(() => UserRefreshToken, (refresh) => refresh.user)
  refreshTokens: UserRefreshToken[];
}
