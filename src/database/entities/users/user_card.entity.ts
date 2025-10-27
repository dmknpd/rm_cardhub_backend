import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { User } from './user.entity';
import { Card } from '../cards/card.entity';
import { Auction } from '../auctions/auction.entity';

@Entity('users_cards')
export class UserCard {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'timestamptz' })
  obtained_at: Date;

  // --- Relations ---

  //User
  @ManyToOne(() => User, (user) => user.userCards, { nullable: false })
  @JoinColumn({ name: 'user_id' })
  user: User;

  //Card
  @ManyToOne(() => Card, (card) => card.userCards, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'card_id' })
  card: Card;

  //Auction
  @OneToMany(() => Auction, (auction) => auction.userCard)
  auctions: Auction[];
}
