import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  ManyToMany,
  JoinTable,
  OneToMany,
} from 'typeorm';
import { Location } from './location.entity';
import { User } from '../users/user.entity';
import { CardSet } from './card_set.entity';
import { Episode } from './episode.entity';
import { UserCard } from '../users/user_card.entity';

export enum CardRarity {
  COMMON = 'common',
  RARE = 'rare',
  EPIC = 'epic',
  LEGENDARY = 'legendary',
}

export enum CardSource {
  API = 'api',
  CUSTOM = 'custom',
}

@Entity('cards')
export class Card {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100, unique: true })
  name: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  image: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  character_type: string;

  @Column({ type: 'enum', enum: CardRarity })
  rarity: CardRarity;

  @Column({ type: 'boolean', default: false })
  active: boolean;

  @Column({ type: 'enum', enum: CardSource })
  source: CardSource;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // --- Relations ---

  //User
  @OneToMany(() => UserCard, (userCard) => userCard.card)
  userCards: UserCard[];

  @ManyToOne(() => User, (user) => user.createdCards, { nullable: true })
  @JoinColumn({ name: 'created_by' })
  createdBy: User;

  //CardSet
  @ManyToMany(() => CardSet, (cardSet) => cardSet.cards)
  @JoinTable({
    name: 'card_sets_cards',
    joinColumn: { name: 'card_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'card_set_id', referencedColumnName: 'id' },
  })
  cardSets: CardSet[];

  //Location
  @ManyToOne(() => Location, (location) => location.cards)
  @JoinColumn({ name: 'location_id' })
  location: Location;

  //Episode
  @ManyToMany(() => Episode, (episode) => episode.cards)
  @JoinTable({
    name: 'cards_episodes',
    joinColumn: { name: 'card_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'episode_id', referencedColumnName: 'id' },
  })
  episodes: Episode[];
}
