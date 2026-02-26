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
import { InvoiceState, PaymentMethod } from "../../utils/types";

@Entity({ name: "sale_summary" })
export class SaleSummaryEntity {
  @PrimaryGeneratedColumn({ type: "bigint" })
  id: number;

  @Column({ name: "user_id", type: "bigint" })
  userId: number;

  @Column({ name: "billing_date" })
  billingDate: string;

  @Column({ name: "credits_amount" })
  creditsAmount: number;

  @Column({ name: "amount", type: "float" })
  amount: number;

  @Column({ name: "invoice_id", unique: true })
  invoiceId: string;

  @Column({ name: "transaction_id", nullable: true })
  transactionId: string;

  @Column({ name: "upload_file_name", nullable: true })
  uploadFileName: string;

  @Column({ name: "payment_method" })
  paymentMethod: PaymentMethod;

  @Column({ name: "status" })
  status: InvoiceState;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt: Date;

  @ManyToOne(() => UserEntity, (user) => user.saleSummaries)
  @JoinColumn({ name: "user_id" })
  user: UserEntity;
}
