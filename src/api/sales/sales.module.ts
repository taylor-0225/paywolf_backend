import { SalesController } from "./sales.controller";
import { Module } from "@nestjs/common";
import { SalesService } from "./sales.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { CommonModule } from "../common/common.module";
import { SaleSummaryEntity } from "../../orm/entities/sale-summary.entity";

@Module({
  imports: [TypeOrmModule.forFeature([SaleSummaryEntity]), CommonModule],
  controllers: [SalesController],
  providers: [SalesService],
  exports: [SalesService],
})
export class SalesModule {}
