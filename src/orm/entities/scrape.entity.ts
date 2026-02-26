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
import { UserEntity } from "./user.entity";
import { ScrapePlatformEnum, ScrapeStatusEnum, ScrapeTypeEnum, SearchTypeEnum } from "../../utils/types";
import { ScrapeItemEntity } from "./scrape-item.entity";

@Entity({ name: "scrape" })
export class ScrapeEntity {
  @PrimaryGeneratedColumn({ type: "bigint" })
  id: number;

  @Column({ name: "user_id", type: "bigint" })
  userId: number;

  @Column({ name: "scrape_type", default: ScrapeTypeEnum.Leads })
  scrapeType: ScrapeTypeEnum;

  @Column({ name: "keyword", nullable: true })
  keyword: string;

  @Column({ name: "country" })
  country: string;

  @Column({ name: "pid", nullable: true })
  pid: number;

  @Column({ name: "region", nullable: true })
  region: string;

  @Column({ name: "region_code", nullable: true })
  regionCode: string;

  @Column({ name: "platform", default: ScrapePlatformEnum.All })
  platform: ScrapePlatformEnum;

  @Column({ name: "fetch_limit", type: "int", default: 10 })
  fetchLimit: number;

  @Column({ name: "total", type: "int", default: 0 })
  total: number;

  @Column({ name: "industry", type: "jsonb", default: [] })
  industry: string[];

  @Column({ name: "company_size", type: "jsonb", default: [] })
  companySize: string[];

  @Column({ name: "status", default: ScrapeStatusEnum.Waiting })
  status: ScrapeStatusEnum;

  @Column({ name: "search_type", default: SearchTypeEnum.Company })
  searchType: SearchTypeEnum;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt: Date;

  @ManyToOne(() => UserEntity, (user) => user.scrapes)
  @JoinColumn({ name: "user_id" })
  user: UserEntity;

  @OneToMany(() => ScrapeItemEntity, (scrapeItem) => scrapeItem.scrape)
  scrapeItems: ScrapeItemEntity[];
}
