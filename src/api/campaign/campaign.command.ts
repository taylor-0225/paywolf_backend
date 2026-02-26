import { Injectable } from "@nestjs/common";
import { Command } from "nestjs-command";
import { InjectRepository } from "@nestjs/typeorm";
import { CampaignEntity } from "../../orm/entities/campaign.entity";
import { Repository } from "typeorm";
import { LeadListLinkedinItemEntity } from "../../orm/entities/lead-list-linkedin-item.entity";
import { CampaignStatusEnum, CampaignStrategy, ScrapePlatformEnum } from "../../utils/types";
import { sendEmailToLead } from "../../utils/sendgrid";
import { sleep } from "../../utils/common";
import { LeadListItemEntity } from "../../orm/entities/lead-list-item.entity";

@Injectable()
export class CampaignCommand {
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  constructor(
    @InjectRepository(CampaignEntity)
    private campaignRepo: Repository<CampaignEntity>,
    @InjectRepository(LeadListItemEntity)
    private leadListItemRepo: Repository<LeadListItemEntity>,
    @InjectRepository(LeadListLinkedinItemEntity)
    private leadListLinkedinItemRepo: Repository<LeadListLinkedinItemEntity>,
  ) {}

  @Command({
    command: "run:campaigns",
    describe: "run campaigns",
  })
  async importCampaigns() {
    const waitingCampaigns = await this.campaignRepo.find({
      where: { status: CampaignStatusEnum.Waiting, strategy: CampaignStrategy.Email },
      relations: ["user"],
    });
    for (const campaign of waitingCampaigns) {
      await this._runCampaign(campaign);
    }
  }

  async _runCampaign(campaign: CampaignEntity) {
    await this.campaignRepo.update(campaign.id, { status: CampaignStatusEnum.Processing });

    let done = 0;
    switch (campaign.platform) {
      case ScrapePlatformEnum.All: {
        const leadItems = await this.leadListItemRepo.find({
          where: { leadListId: campaign.leadListId },
          relations: ["scrapeItem"],
        });

        for (const item of leadItems) {
          switch (campaign.strategy) {
            case CampaignStrategy.Email: {
              if (item.scrapeItem.email) {
                const yourName = `${campaign.user.firstName} ${campaign.user.lastName}`;
                const leadName = item.scrapeItem.title;
                const subject = campaign.subject.replace(/\[Name]/g, leadName).replace(/\[Your Name]/g, yourName);
                const message = campaign.message
                  .replace(/\[Name]/g, leadName)
                  .replace(/\[Your Name]/g, yourName)
                  .replace(/\n/g, "<br/>");
                const email = item.scrapeItem.email;

                // Test
                // const email = "seijiito1102@gmail.com";
                // const fromEmail = "seijiito1102@outlook.com";
                // await sendEmailToLead(fromEmail, yourName, email, subject, message);

                await sendEmailToLead(campaign.user.email, yourName, email, subject, message);
                await sleep(500);
              }
              await this.campaignRepo.update(campaign.id, {
                status: CampaignStatusEnum.Completed,
                done: leadItems.length,
              });
              break;
            }
            case CampaignStrategy.LinkedinInvite:
            case CampaignStrategy.LinkedinMessage:
          }
        }

        done = leadItems.length;
        break;
      }
      case ScrapePlatformEnum.LinkedIn: {
        const leadItems = await this.leadListLinkedinItemRepo.find({
          where: { leadListId: campaign.leadListId },
          relations: ["scrapeLinkedinPersonItem"],
        });

        for (const item of leadItems) {
          switch (campaign.strategy) {
            case CampaignStrategy.Email: {
              if (item.scrapeLinkedinPersonItem.email) {
                const yourName = `${campaign.user.firstName} ${campaign.user.lastName}`;
                const leadName = item.scrapeLinkedinPersonItem.title;
                const subject = campaign.subject.replace(/\[Name]/g, leadName).replace(/\[Your Name]/g, yourName);
                const message = campaign.message
                  .replace(/\[Name]/g, leadName)
                  .replace(/\[Your Name]/g, yourName)
                  .replace(/\n/g, "<br/>");
                const email = item.scrapeLinkedinPersonItem.email;

                // Test
                // const email = "seijiito1102@gmail.com";
                // const fromEmail = "seijiito1102@outlook.com";
                // await sendEmailToLead(fromEmail, yourName, email, subject, message);

                await sendEmailToLead(campaign.user.email, yourName, email, subject, message);
                await sleep(500);
                // console.log("sent");
              }
              break;
            }
            case CampaignStrategy.LinkedinInvite:
            case CampaignStrategy.LinkedinMessage:
          }
        }

        done = leadItems.length;
        break;
      }
    }

    await this.campaignRepo.update(campaign.id, {
      status: CampaignStatusEnum.Completed,
      done,
    });
  }
}
