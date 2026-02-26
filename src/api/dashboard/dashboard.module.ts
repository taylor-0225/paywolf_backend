import { DashboardController } from "./dashboard.controller";
import { Module } from "@nestjs/common";
import { DashboardService } from "./dashboard.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { CommonModule } from "../common/common.module";

@Module({
  imports: [TypeOrmModule.forFeature([]), CommonModule],
  controllers: [DashboardController],
  providers: [DashboardService],
  exports: [DashboardService],
})
export class DashboardModule {}
