import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToMany,
  CreateDateColumn,
} from 'typeorm';
import { Card } from './card.entity';

@Entity('episodes')
export class Episode {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'timestamptz' })
  air_date: Date;

  @Column({ type: 'varchar', length: 20, unique: true })
  episode: string;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  // --- Relations ---

  //Card
  @ManyToMany(() => Card, (card) => card.episodes)
  cards: Card[];
}
