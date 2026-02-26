import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { ScrapeEntity } from "./scrape.entity";
import { LeadListLinkedinItemEntity } from "./lead-list-linkedin-item.entity";

@Entity({ name: "scrape_linkedin_person_item" })
export class ScrapeLinkedinPersonItemEntity {
  @PrimaryGeneratedColumn({ type: "bigint" })
  id: number;

  @Column({ name: "scrape_id", type: "bigint" })
  scrapeId: string;

  @Column({ name: "title" })
  title: string;

  @Column({ name: "website", nullable: true })
  website: string;

  @Column({ name: "email", nullable: true })
  email: string;

  @Column({ name: "phone_number", nullable: true })
  phoneNumber: string;

  @Column({ name: "twitter", nullable: true })
  twitter: string;

  @Column({ name: "birthday", nullable: true })
  birthday: string;

  @Column({ name: "linkedin", nullable: true })
  linkedin: string;

  @Column({ name: "headline", nullable: true })
  headline: string;

  @Column({ name: "company", nullable: true })
  company: string;

  @Column({ name: "college", nullable: true })
  college: string;

  @Column({ name: "location", nullable: true })
  location: string;

  @Column({ name: "description", nullable: true })
  description: string;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt: Date;

  @ManyToOne(() => ScrapeEntity, (scrape) => scrape.scrapeItems, { onDelete: "CASCADE" })
  @JoinColumn({ name: "scrape_id" })
  scrape: ScrapeEntity;

  @OneToMany(() => LeadListLinkedinItemEntity, (leadItem) => leadItem.scrapeLinkedinPersonItem)
  leadListLinkedinPersonItem: LeadListLinkedinItemEntity;
}
