import { Module } from "@nestjs/common";
import { DbService } from "./db.service";
import { ConfigEntity } from "../../orm/entities/config.entity";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UserEntity } from "../../orm/entities/user.entity";
import { NotificationEntity } from "../../orm/entities/notification.entity";
import { ScrapePyService } from "./scrape-py-service.service";
import { ScrapeEntity } from "../../orm/entities/scrape.entity";
import { ScrapeItemEntity } from "../../orm/entities/scrape-item.entity";
import { ScrapeSummaryEntity } from "../../orm/entities/scrape-summary.entity";
import { SaleSummaryEntity } from "../../orm/entities/sale-summary.entity";
import { CacheService } from "./cache-service";
import { D7ApiService } from "./d7-api.service";
import { CampaignEntity } from "../../orm/entities/campaign.entity";
import { LeadListEntity } from "../../orm/entities/lead-list.entity";
import { LeadListItemEntity } from "../../orm/entities/lead-list-item.entity";
import { LeadListLinkedinItemEntity } from "../../orm/entities/lead-list-linkedin-item.entity";
import { ScrapeLinkedinPersonItemEntity } from "../../orm/entities/scrape-linkedin-person-item.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ConfigEntity,
      UserEntity,
      NotificationEntity,
      ScrapeEntity,
      ScrapeItemEntity,
      ScrapeLinkedinPersonItemEntity,
      ScrapeSummaryEntity,
      SaleSummaryEntity,
      CampaignEntity,
      LeadListEntity,
      LeadListItemEntity,
      LeadListLinkedinItemEntity,
    ]),
  ],
  providers: [DbService, ScrapePyService, CacheService, D7ApiService],
  exports: [DbService, ScrapePyService, CacheService, D7ApiService],
})
export class CommonModule {}
