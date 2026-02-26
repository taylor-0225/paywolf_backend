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
import { CampaignStatusEnum, CampaignStrategy, ScrapePlatformEnum } from "../../utils/types";
import { LeadListEntity } from "./lead-list.entity";

@Entity({ name: "campaign" })
export class CampaignEntity {
  @PrimaryGeneratedColumn({ type: "bigint" })
  id: number;

  @Column({ name: "user_id", type: "bigint" })
  userId: number;

  @Column({ name: "lead_list_id", type: "bigint" })
  leadListId: number;

  @Column({ name: "platform", default: ScrapePlatformEnum.All })
  platform: ScrapePlatformEnum;

  @Column({ name: "name" })
  name: string;

  @Column({ name: "subject" })
  subject: string;

  @Column({ name: "message" })
  message: string;

  @Column({ name: "total", type: "int", default: 0 })
  total: number;

  @Column({ name: "connected", type: "int", default: 0 })
  connected: number;

  @Column({ name: "done", type: "int", default: 0 })
  done: number;

  @Column({ name: "status", default: CampaignStatusEnum.Preparing })
  status: CampaignStatusEnum;

  @Column({ name: "strategy", default: CampaignStrategy.LinkedinInvite })
  strategy: CampaignStrategy;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt: Date;

  @ManyToOne(() => UserEntity, (user) => user.scrapes)
  @JoinColumn({ name: "user_id" })
  user: UserEntity;

  @ManyToOne(() => LeadListEntity, (leadList) => leadList.campaigns, { onDelete: "CASCADE" })
  @JoinColumn({ name: "lead_list_id" })
  leadList: LeadListEntity;
}
