import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToOne,
} from 'typeorm';
import { User } from './user.entity';
import { Card } from '../cards/card.entity';
import { Auction } from '../auctions/auction.entity';

@Entity('users_cards')
export class UserCard {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'timestamp' })
  obtained_at: Date;

  // --- Relations ---

  //User
  @ManyToOne(() => User, (user) => user.userCards)
  @JoinColumn({ name: 'user_id' })
  user: User;

  //Card
  @ManyToOne(() => Card, (card) => card.userCards, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'card_id' })
  card: Card;

  //Auction
  @OneToOne(() => Auction, (auction) => auction.userCard)
  auction: Auction;
}
