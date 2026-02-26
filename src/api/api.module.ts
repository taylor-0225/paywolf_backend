import { UserModule } from "./user/user.module";
import { Module } from "@nestjs/common";
import { ApiController } from "./api.controller";
import { AuthModule } from "./auth/auth.module";
import { SalesModule } from "./sales/sales.module";
import { ScrapeModule } from "./scrape/scrape.module";
import { DashboardModule } from "./dashboard/dashboard.module";
import { CampaignModule } from "./campaign/campaign.module";
import { PaymentsModule } from "./payments/payments.module";

@Module({
  imports: [AuthModule, UserModule, SalesModule, ScrapeModule, DashboardModule, CampaignModule, PaymentsModule],
  providers: [],
  controllers: [ApiController],
  exports: [],
})
export class ApiModule {}
