import {
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToMany,
} from 'typeorm';
import { Message } from './message.entity';
import { User } from '../users/user.entity';

@Entity('chats')
export class Chat {
  @PrimaryGeneratedColumn()
  id: number;

  @CreateDateColumn({ type: 'timestamptz' })
  created_at: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updated_at: Date;

  // --- Relations ---

  //User
  @ManyToMany(() => User, (user) => user.chats, { onDelete: 'CASCADE' })
  users: User[];

  //Message
  @OneToMany(() => Message, (message) => message.chat)
  messages: Message[];
}
