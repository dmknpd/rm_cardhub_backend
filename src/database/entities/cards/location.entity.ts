import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { Card } from './card.entity';

@Entity('locations')
export class Location {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 100 })
  type: string;

  @Column({ type: 'varchar', length: 100 })
  dimension: string;

  @Column({ type: 'text' })
  url: string;

  @CreateDateColumn()
  created_at: Date;

  // --- Relations ---

  //Card
  @OneToMany(() => Card, (card) => card.location)
  cards: Card[];
}
