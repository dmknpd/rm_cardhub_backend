import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { Card } from './card.entity';

@Entity('card_sets')
export class CardSet {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100, unique: true })
  name: string;

  @Column({ type: 'integer', default: 0 })
  bonus_rating: number;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updated_at: Date;

  // --- Relations ---

  //Card
  @ManyToMany(() => Card, (card) => card.cardSets, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinTable({
    name: 'card_sets_cards',
    joinColumn: { name: 'card_set_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'card_id', referencedColumnName: 'id' },
  })
  cards: Card[];
}
