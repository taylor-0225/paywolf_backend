import { ScrapeController } from "./scrape.controller";
import { Module } from "@nestjs/common";
import { ScrapeService } from "./scrape.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { CommonModule } from "../common/common.module";
import { UserEntity } from "../../orm/entities/user.entity";
import { ScrapeEntity } from "../../orm/entities/scrape.entity";
import { ScrapeItemEntity } from "../../orm/entities/scrape-item.entity";
import { ScrapeCommand } from "./scrape.command";
import { ScrapeLinkedinItemEntity } from "../../orm/entities/scrape-linkedin-item.entity";
import { ScrapeLinkedinPersonItemEntity } from "../../orm/entities/scrape-linkedin-person-item.entity";
import { ScrapeLinkedinJobItemEntity } from "../../orm/entities/scrape-linkedin-job-item.entity";
import { LeadListEntity } from "../../orm/entities/lead-list.entity";
import { LeadListLinkedinItemEntity } from "../../orm/entities/lead-list-linkedin-item.entity";
import { LeadListItemEntity } from "../../orm/entities/lead-list-item.entity";
import { CampaignEntity } from "../../orm/entities/campaign.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      ScrapeEntity,
      ScrapeItemEntity,
      ScrapeLinkedinItemEntity,
      ScrapeLinkedinPersonItemEntity,
      ScrapeLinkedinJobItemEntity,
      CampaignEntity,
      LeadListEntity,
      LeadListItemEntity,
      LeadListLinkedinItemEntity,
    ]),
    CommonModule,
  ],
  controllers: [ScrapeController],
  providers: [ScrapeService, ScrapeCommand],
  exports: [ScrapeService],
})
export class ScrapeModule {}
