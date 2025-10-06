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

  @Column({ type: 'timestamp' })
  air_date: Date;

  @Column({ type: 'varchar', length: 20 })
  episode: string;

  @Column({ type: 'text' })
  url: string;

  @CreateDateColumn()
  created_at: Date;

  // --- Relations ---

  //Card
  @ManyToMany(() => Card, (card) => card.episodes)
  cards: Card[];
}
