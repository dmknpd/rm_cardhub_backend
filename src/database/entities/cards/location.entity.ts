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

  @Column({ type: 'varchar', length: 255, unique: true })
  name: string;

  @Column({ type: 'varchar', length: 100, default: 'unknown' })
  type: string;

  @Column({ type: 'varchar', length: 100, default: 'unknown' })
  dimension: string;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  // --- Relations ---

  //Card
  @OneToMany(() => Card, (card) => card.location)
  cards: Card[];
}
