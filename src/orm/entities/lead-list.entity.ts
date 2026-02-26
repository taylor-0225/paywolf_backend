import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { LeadListLinkedinItemEntity } from "./lead-list-linkedin-item.entity";
import { ScrapePlatformEnum } from "../../utils/types";
import { CampaignEntity } from "./campaign.entity";
import { LeadListItemEntity } from "./lead-list-item.entity";

@Entity({ name: "lead_list" })
export class LeadListEntity {
  @PrimaryGeneratedColumn({ type: "bigint" })
  id: number;

  @Column({ name: "user_id", type: "bigint" })
  userId: number;

  @Column({ name: "list_name" })
  listName: string;

  @Column({ name: "keyword", nullable: true })
  keyword: string;

  @Column({ name: "country" })
  country: string;

  @Column({ name: "region", nullable: true })
  region: string;

  @Column({ name: "region_code", nullable: true })
  regionCode: string;

  @Column({ name: "company", nullable: true })
  company: string;

  @Column({ name: "platform", default: ScrapePlatformEnum.All })
  platform: ScrapePlatformEnum;

  @Column({ name: "total", type: "int" })
  total: number;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt: Date;

  @OneToMany(() => LeadListItemEntity, (leadListItem) => leadListItem.leadList)
  leadListItems: LeadListItemEntity[];

  @OneToMany(() => LeadListLinkedinItemEntity, (leadListItem) => leadListItem.leadList)
  leadListLinkedinItems: LeadListLinkedinItemEntity[];

  @OneToMany(() => CampaignEntity, (campaign) => campaign.leadList)
  campaigns: CampaignEntity[];
}
