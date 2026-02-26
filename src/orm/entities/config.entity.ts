import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

@Entity({ name: "config" })
export class ConfigEntity {
  @PrimaryGeneratedColumn({ type: "bigint" })
  id?: number;

  @Column({ name: "name", unique: true })
  name: string;

  @Column({ name: "value", nullable: true })
  value: string;

  @CreateDateColumn({ name: "created_at", type: "timestamptz" })
  createdAt?: Date;

  @UpdateDateColumn({ name: "updated_at", type: "timestamptz" })
  updatedAt?: Date;
}
