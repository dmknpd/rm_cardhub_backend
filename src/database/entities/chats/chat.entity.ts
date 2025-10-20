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

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // --- Relations ---

  //User
  @ManyToMany(() => User, (user) => user.chats, { nullable: false })
  users: User[];

  //Message
  @OneToMany(() => Message, (message) => message.chat)
  messages: Message[];
}
