import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from "typeorm";
import { LeadListEntity } from "./lead-list.entity";
import { ScrapeLinkedinPersonItemEntity } from "./scrape-linkedin-person-item.entity";

@Entity({ name: "lead_list_linkedin_item" })
export class LeadListLinkedinItemEntity {
  @PrimaryGeneratedColumn({ type: "bigint" })
  id: number;

  @Column({ name: "lead_list_id", type: "bigint" })
  leadListId: number;

  @Column({ name: "scrape_linkedin_person_item_id", type: "bigint" })
  scrapeLinkedinPersonItemId: number;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt: Date;

  @ManyToOne(() => LeadListEntity, (leadList) => leadList.leadListLinkedinItems, { onDelete: "CASCADE" })
  @JoinColumn({ name: "lead_list_id" })
  leadList: LeadListEntity;

  @ManyToOne(() => ScrapeLinkedinPersonItemEntity, (person) => person.leadListLinkedinPersonItem, {
    onDelete: "CASCADE",
  })
  @JoinColumn({ name: "scrape_linkedin_person_item_id" })
  scrapeLinkedinPersonItem: ScrapeLinkedinPersonItemEntity;
}
