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

@Entity({ name: "scrape_linkedin_item" })
export class ScrapeLinkedinItemEntity {
  @PrimaryGeneratedColumn({ type: "bigint" })
  id: number;

  @Column({ name: "scrape_id", type: "bigint" })
  scrapeId: string;

  @Column({ name: "name" })
  title: string;

  @Column({ name: "category", nullable: true })
  category: string;

  @Column({ name: "website", nullable: true })
  website: string;

  @Column({ name: "address", nullable: true })
  address: string;

  @Column({ name: "image", nullable: true })
  image: string;

  @Column({ name: "linkedin", nullable: true })
  linkedin: string;

  @Column({ name: "description", nullable: true })
  description: string;

  @Column({ name: "num_employees", nullable: true })
  numEmployees: string;

  @Column({ name: "founded", nullable: true })
  founded: string;

  @Column({ name: "company_size", nullable: true })
  companySize: string;

  @Column({ name: "specialties", nullable: true })
  specialties: string;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt: Date;

  @ManyToOne(() => ScrapeEntity, (scrape) => scrape.scrapeItems)
  @JoinColumn({ name: "scrape_id" })
  scrape: ScrapeEntity;
}
