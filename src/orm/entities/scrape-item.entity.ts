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
import { LeadListItemEntity } from "./lead-list-item.entity";

@Entity({ name: "scrape_item" })
export class ScrapeItemEntity {
  @PrimaryGeneratedColumn({ type: "bigint" })
  id: number;

  @Column({ name: "scrape_id", type: "bigint" })
  scrapeId: string;

  @Column({ name: "title" })
  title: string;

  @Column({ name: "category", nullable: true })
  category: string;

  @Column({ name: "website", nullable: true })
  website: string;

  @Column({ name: "address", nullable: true })
  address: string;

  @Column({ name: "phone", nullable: true })
  phone: string;

  @Column({ name: "email", nullable: true })
  email: string;

  @Column({ name: "linkedin", nullable: true })
  linkedin: string;

  @Column({ name: "facebook", nullable: true })
  facebook: string;

  @Column({ name: "twitter", nullable: true })
  twitter: string;

  @Column({ name: "telegram", nullable: true })
  telegram: string;

  @Column({ name: "instagram", nullable: true })
  instagram: string;

  @Column({ name: "googlestars", type: "float", nullable: true })
  googlestars: number;

  @Column({ name: "googlecount", type: "int", nullable: true })
  googlecount: number;

  @Column({ name: "fbstars", type: "float", nullable: true })
  fbstars: number;

  @Column({ name: "fbcount", type: "int", nullable: true })
  fbcount: number;

  @Column({ name: "fbpixel", type: "boolean", default: false })
  fbpixel: boolean;

  @Column({ name: "schema", type: "boolean", default: false })
  schema: boolean;

  @Column({ name: "gremarketing", type: "boolean", default: false })
  gremarketing: boolean;

  @Column({ name: "ganalytics", type: "boolean", default: false })
  ganalytics: boolean;

  @Column({ name: "lianalytics", type: "boolean", default: false })
  lianalytics: boolean;

  @Column({ name: "uses_wp", type: "boolean", default: false })
  usesWp: boolean;

  @Column({ name: "uses_shopify", type: "boolean", default: false })
  usesShopify: boolean;

  @Column({ name: "mobilefriendly", type: "boolean", default: false })
  mobileFriendly: boolean;

  @Column({ name: "google_rank", type: "int", nullable: true })
  googleRank: number;

  @Column({ name: "ig_followers", type: "int", nullable: true })
  igFollowers: number;

  @Column({ name: "ig_follows", type: "int", nullable: true })
  igFollows: number;

  @Column({ name: "ig_isbusiness", type: "boolean", default: false })
  igIsBusiness: number;

  @Column({ name: "ig_media_count", type: "int", nullable: true })
  igMediaCount: number;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt: Date;

  @ManyToOne(() => ScrapeEntity, (scrape) => scrape.scrapeItems, { onDelete: "CASCADE" })
  @JoinColumn({ name: "scrape_id" })
  scrape: ScrapeEntity;

  @OneToMany(() => LeadListItemEntity, (leadItem) => leadItem.scrapeItem)
  leadListItems: LeadListItemEntity[];
}
