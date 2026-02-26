import { CampaignController } from "./campaign.controller";
import { Module } from "@nestjs/common";
import { CampaignService } from "./campaign.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { CommonModule } from "../common/common.module";
import { CampaignEntity } from "../../orm/entities/campaign.entity";
import { LeadListLinkedinItemEntity } from "../../orm/entities/lead-list-linkedin-item.entity";
import { CampaignCommand } from "./campaign.command";
import { LeadListItemEntity } from "../../orm/entities/lead-list-item.entity";
import { LeadListEntity } from "../../orm/entities/lead-list.entity";
import { UserEntity } from "../../orm/entities/user.entity";

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      CampaignEntity,
      LeadListEntity,
      LeadListItemEntity,
      LeadListLinkedinItemEntity,
    ]),
    CommonModule,
  ],
  controllers: [CampaignController],
  providers: [CampaignService, CampaignCommand],
  exports: [CampaignService],
})
export class CampaignModule {}
