import { PaymentsController } from "./payments.controller";
import { Module } from "@nestjs/common";
import { PaymentsService } from "./payments.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { CommonModule } from "../common/common.module";
import { UserEntity } from "../../orm/entities/user.entity";
import { BillingAddressEntity } from "../../orm/entities/billing-address.entity";
import { SaleSummaryEntity } from "../../orm/entities/sale-summary.entity";

@Module({
  imports: [TypeOrmModule.forFeature([UserEntity, BillingAddressEntity, SaleSummaryEntity]), CommonModule],
  controllers: [PaymentsController],
  providers: [PaymentsService],
  exports: [PaymentsService],
})
export class PaymentsModule {}
