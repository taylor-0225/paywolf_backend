import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { ScrapeEntity } from "./scrape.entity";

@Entity({ name: "scrape_linkedin_job_item" })
export class ScrapeLinkedinJobItemEntity {
  @PrimaryGeneratedColumn({ type: "bigint" })
  id: number;

  @Column({ name: "scrape_id", type: "bigint" })
  scrapeId: string;

  @Column({ name: "title" })
  title: string;

  @Column({ name: "company", nullable: true })
  company: string;

  @Column({ name: "metadata", nullable: true })
  metadata: string;

  @Column({ name: "primary_description", nullable: true })
  primaryDescription: string;

  @Column({ name: "linkedin", nullable: true })
  linkedin: string;

  @Column({ name: "description", nullable: true })
  description: string;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt: Date;

  @ManyToOne(() => ScrapeEntity, (scrape) => scrape.scrapeItems)
  @JoinColumn({ name: "scrape_id" })
  scrape: ScrapeEntity;
}
