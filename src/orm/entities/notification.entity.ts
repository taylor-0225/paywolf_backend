import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { UserEntity } from "./user.entity";
import { NotificationCategoryType } from "../../utils/types";

@Entity({ name: "notification" })
export class NotificationEntity {
  @PrimaryGeneratedColumn({ type: "bigint" })
  id: number;

  @Column({ name: "category" })
  category: NotificationCategoryType;

  @Column({ name: "title" })
  title: string;

  @Column({ name: "description" })
  description: string;

  @Column({ name: "user_id", type: "bigint" })
  userId: number;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt?: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt?: Date;

  @ManyToOne(() => UserEntity, (user) => user.notifications)
  @JoinColumn({ name: "user_id" })
  user: UserEntity;
}
