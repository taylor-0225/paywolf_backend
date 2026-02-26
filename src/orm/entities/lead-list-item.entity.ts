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
import { ScrapeItemEntity } from "./scrape-item.entity";

@Entity({ name: "lead_list_item" })
export class LeadListItemEntity {
  @PrimaryGeneratedColumn({ type: "bigint" })
  id: number;

  @Column({ name: "lead_list_id", type: "bigint" })
  leadListId: number;

  @Column({ name: "scrape_item_id", type: "bigint" })
  scrapeItemId: number;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt: Date;

  @ManyToOne(() => LeadListEntity, (leadList) => leadList.leadListItems, { onDelete: "CASCADE" })
  @JoinColumn({ name: "lead_list_id" })
  leadList: LeadListEntity;

  @ManyToOne(() => ScrapeItemEntity, (person) => person.leadListItems, { onDelete: "CASCADE" })
  @JoinColumn({ name: "scrape_item_id" })
  scrapeItem: ScrapeItemEntity;
}
