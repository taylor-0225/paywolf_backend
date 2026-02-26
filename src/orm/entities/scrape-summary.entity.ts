import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from "typeorm";
import { UserEntity } from "./user.entity";

@Entity({ name: "scrape_summary" })
@Unique("uk_scrape_summary", ["userId", "month"])
export class ScrapeSummaryEntity {
  @PrimaryGeneratedColumn({ type: "bigint" })
  id: number;

  @Column({ name: "user_id", type: "bigint" })
  userId: number;

  @Column({ name: "month", type: "date" })
  month: Date;

  @Column({ name: "total_credits", type: "int", default: 0 })
  totalCredits: number;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt: Date;

  @ManyToOne(() => UserEntity, (user) => user.scrapeSummaries)
  @JoinColumn({ name: "user_id" })
  user: UserEntity;
}
