import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { UserEntity } from "./user.entity";

@Entity({ name: "billing_address" })
export class BillingAddressEntity {
  @PrimaryGeneratedColumn({ type: "bigint" })
  id: number;

  @Column({ name: "user_id", type: "bigint" })
  userId: number;

  @Column({ name: "is_active", type: "boolean", default: false })
  isActive: boolean;

  @Column({ name: "phone", nullable: true })
  phone: string;

  @Column({ name: "first_name", nullable: true })
  firstName: string;

  @Column({ name: "last_name", nullable: true })
  lastName: string;

  @Column({ name: "vat_id", nullable: true })
  vatId: string;

  @Column({ name: "address", nullable: true })
  address: string;

  @Column({ name: "company_name", nullable: true })
  companyName: string;

  @Column({ name: "company_address", nullable: true })
  companyAddress: string;

  @Column({ name: "company_registration_number", nullable: true })
  registrationNumber: string;

  @Column({ name: "contact_person_name", nullable: true })
  contactPersonName: string;

  @Column({ name: "company_website", nullable: true })
  companyWebsite: string;

  @Column({ name: "country", default: "US" })
  country: string;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt: Date;

  @ManyToOne(() => UserEntity, (user) => user.billingAddresses)
  user: UserEntity;
}
