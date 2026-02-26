import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { NotificationEntity } from "./notification.entity";
import { ScrapeEntity } from "./scrape.entity";
import { ScrapeSummaryEntity } from "./scrape-summary.entity";
import { SaleSummaryEntity } from "./sale-summary.entity";
import { CustomerType, PlanType } from "../../utils/types";
import { BillingAddressEntity } from "./billing-address.entity";

@Entity({ name: "user" })
export class UserEntity {
  @PrimaryGeneratedColumn({ type: "bigint" })
  id: number;

  @Column({ name: "email", unique: true })
  email: string;

  @Column({ name: "password" })
  password: string;

  @Column({ name: "phone", nullable: true })
  phone: string;

  @Column({ name: "first_name", nullable: true })
  firstName: string;

  @Column({ name: "last_name", nullable: true })
  lastName: string;

  @Column({ name: "vat_id", nullable: true })
  vatId: string;

  @Column({ name: "company", nullable: true })
  company: string;

  @Column({ name: "company_address", nullable: true })
  companyAddress?: string;

  @Column({ name: "company_registration_number", nullable: true })
  registrationNumber: string;

  @Column({ name: "company_site", nullable: true })
  companySite: string;

  @Column({ name: "country", default: "US" })
  country: string;

  @Column({ name: "language", default: "en" })
  language: string;

  @Column({ name: "role" })
  role: string;

  @Column({ name: "access_token", nullable: true })
  accessToken: string;

  @Column({ name: "is_active", default: true })
  isActive: boolean;

  @Column({ name: "is_verified", default: false })
  isVerified: boolean;

  @Column({ name: "image_url", nullable: true })
  imageUrl: string;

  @Column({ name: "address", nullable: true })
  address?: string;

  @Column({ name: "credits", type: "int", default: 0 })
  credits: number;

  @Column({ name: "search", type: "int", default: 1 })
  search: number;

  @Column({ name: "campaigns", type: "int", default: 1 })
  campaigns: number;

  @Column({ name: "plan", default: PlanType.Free })
  plan: PlanType;

  @Column({ name: "website", nullable: true })
  website?: string;

  @Column({ name: "customer_type", default: CustomerType.Individual })
  customerType: string;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt: Date;

  @OneToMany(() => NotificationEntity, (notification) => notification.user)
  notifications: NotificationEntity[];

  @OneToMany(() => ScrapeEntity, (scrape) => scrape.user)
  scrapes: ScrapeEntity[];

  @OneToMany(() => ScrapeSummaryEntity, (summary) => summary.user)
  scrapeSummaries: ScrapeSummaryEntity[];

  @OneToMany(() => SaleSummaryEntity, (summary) => summary.user)
  saleSummaries: SaleSummaryEntity[];

  @OneToMany(() => BillingAddressEntity, (billingAddress) => billingAddress.user)
  billingAddresses: BillingAddressEntity[];
}
