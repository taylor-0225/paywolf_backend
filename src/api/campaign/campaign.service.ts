import { HttpException, HttpStatus, Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { DbService } from "../common/db.service";
import { CampaignEntity } from "../../orm/entities/campaign.entity";
import { GetListDto } from "./dto/get-list.dto";
import { GenerateMessageDto } from "./dto/generate-message.dto";
import { CreateDto } from "./dto/create.dto";
import { LeadListLinkedinItemEntity } from "../../orm/entities/lead-list-linkedin-item.entity";
import { Pageable } from "../../utils/pageable";
import { CampaignStatusEnum, CampaignStrategy, PlanType, ScrapePlatformEnum } from "../../utils/types";
import { UpdateDto } from "./dto/update.dto";
import AI from "../../utils/openai";
import { LeadListItemEntity } from "../../orm/entities/lead-list-item.entity";
import { LeadListEntity } from "../../orm/entities/lead-list.entity";
import { UserEntity } from "../../orm/entities/user.entity";

@Injectable()
export class CampaignService {
  private readonly logger = new Logger();

  constructor(
    @InjectRepository(UserEntity)
    private userRepo: Repository<UserEntity>,
    @InjectRepository(CampaignEntity)
    private campaignRepo: Repository<CampaignEntity>,
    @InjectRepository(LeadListEntity)
    private leadListRepo: Repository<LeadListEntity>,
    @InjectRepository(LeadListItemEntity)
    private leadListItemRepo: Repository<LeadListItemEntity>,
    @InjectRepository(LeadListLinkedinItemEntity)
    private leadListLinkedinItemRepo: Repository<LeadListLinkedinItemEntity>,
    private readonly dbService: DbService,
  ) {}

  async getCampaignList(userId: number, params: GetListDto) {
    const pageable = new Pageable(params.page);

    const builder = this.campaignRepo.createQueryBuilder().where("user_id = :userId", { userId });

    if (params.type && params.type == "extension") {
      builder.andWhere("strategy != :strategy", { strategy: CampaignStrategy.Email });
    }

    const [list, count] = await builder
      .addOrderBy("created_at", "DESC")
      .skip(pageable.offset)
      .take(pageable.limit)
      .getManyAndCount();

    return {
      items: list,
      totalPages: pageable.getTotalPage(count),
      totalResults: count,
      currentPage: params.page,
    };
  }

  async getCampaign(userId: number, id: number) {
    return this.campaignRepo.findOne(id, { where: { userId } });
  }

  async createCampaign(userId: number, params: CreateDto) {
    const user = await this.userRepo.findOne(userId);
    if (user.plan == PlanType.Free && user.campaigns == 0) {
      throw new HttpException("Campaign is limited to a maximum of your plan", HttpStatus.BAD_REQUEST);
    }

    // decrease campaign
    user.campaigns -= 1;
    await this.userRepo.save(user);

    const leadList = await this.leadListRepo.findOne(params.leadListId, { where: { userId } });

    if (!leadList) {
      throw new HttpException("Invalid lead list", HttpStatus.BAD_REQUEST);
    }

    let leadCount = 0;
    switch (leadList.platform) {
      case ScrapePlatformEnum.All:
        leadCount = await this.leadListItemRepo
          .createQueryBuilder("li")
          .leftJoinAndSelect("li.leadList", "lil")
          .where("li.leadListId = :id", { id: params.leadListId })
          .getCount();
        break;
      case ScrapePlatformEnum.LinkedIn:
        leadCount = await this.leadListLinkedinItemRepo
          .createQueryBuilder("li")
          .leftJoinAndSelect("li.leadList", "lil")
          .where("li.leadListId = :id", { id: params.leadListId })
          .getCount();
        break;
      default:
        throw new HttpException("Invalid lead list", HttpStatus.BAD_REQUEST);
    }

    if (leadCount < 0) {
      throw new HttpException("Invalid lead list", HttpStatus.BAD_REQUEST);
    }

    let campaign;
    if (params.id) {
      campaign = await this.campaignRepo.findOne(params.id, { where: { userId } });
      if (!campaign) {
        throw new HttpException("Invalid campaign", HttpStatus.BAD_REQUEST);
      }
    } else {
      campaign = new CampaignEntity();
    }
    campaign.userId = userId;
    campaign.name = params.name;
    campaign.leadListId = params.leadListId;
    campaign.platform = leadList.platform;
    campaign.total = leadCount;
    campaign.subject = params.subject;
    campaign.message = params.message;
    campaign.strategy = params.strategy;

    return this.campaignRepo.save(campaign);
  }

  async changeCampaign(userId: number, id: number, params: UpdateDto) {
    const campaign = await this.campaignRepo.findOne(id, { where: { userId } });
    if (!campaign) {
      throw new HttpException("Invalid campaign", HttpStatus.BAD_REQUEST);
    }

    if (campaign.status == CampaignStatusEnum.Failed || campaign.status == CampaignStatusEnum.Completed) {
      throw new HttpException("Already proceed campaign", HttpStatus.BAD_REQUEST);
    }

    if (params.run) {
      if (campaign.status != CampaignStatusEnum.Preparing && campaign.status != CampaignStatusEnum.Paused) {
        throw new HttpException("Invalid campaign", HttpStatus.BAD_REQUEST);
      }
      campaign.status = CampaignStatusEnum.Waiting;
    } else {
      if (campaign.status != CampaignStatusEnum.Waiting && campaign.status != CampaignStatusEnum.Processing) {
        throw new HttpException("Invalid campaign", HttpStatus.BAD_REQUEST);
      }
      // TODO
      campaign.status = CampaignStatusEnum.Paused;
    }
    await this.campaignRepo.save(campaign);
  }

  async updateCampaignStatus(userId: number, id: number, status: CampaignStatusEnum) {
    const campaign = await this.campaignRepo.findOne(id, { where: { userId } });
    if (!campaign) {
      throw new HttpException("Invalid campaign", HttpStatus.BAD_REQUEST);
    }

    if (campaign.status == CampaignStatusEnum.Failed || campaign.status == CampaignStatusEnum.Completed) {
      throw new HttpException("Already proceed campaign", HttpStatus.BAD_REQUEST);
    }

    campaign.status = status;
    await this.campaignRepo.save(campaign);

    return { success: true };
  }

  async updateCampaignDone(userId: number, id: number, done: number) {
    const campaign = await this.campaignRepo.findOne(id, { where: { userId } });
    if (!campaign) {
      throw new HttpException("Invalid campaign", HttpStatus.BAD_REQUEST);
    }

    if (campaign.status == CampaignStatusEnum.Failed || campaign.status == CampaignStatusEnum.Completed) {
      throw new HttpException("Already proceed campaign", HttpStatus.BAD_REQUEST);
    }

    campaign.done = done;
    await this.campaignRepo.save(campaign);

    return { success: true };
  }

  async generateMessageByChatGpt(params: GenerateMessageDto) {
    let prompt = "";
    switch (params.strategy) {
      case CampaignStrategy.Email:
        if (params.message) {
          prompt = `I am going to make the email in order to contact with other as the following.\n"${params.message}"\nMake the awesome emails by separating with "------------". Start email subject with "Subject: " and message with "Message: ".`;
        } else {
          prompt = `Generate the awesome emails in order to contact with other by separating with "------------". Start email subject with "Subject: " and message with "Message: ".`;
        }
        break;
      case CampaignStrategy.LinkedinInvite:
        if (params.message) {
          prompt = `I am going to make the invitation messages in order to connect with other on LinkedIn as the following.\n"${params.message}"\nMake the awesome invitation message by separating with "------------".`;
        } else {
          prompt = `Generate the awesome messages in order to connect with other on LinkedIn profile by separating with "------------".`;
        }
        break;
      case CampaignStrategy.LinkedinMessage:
        if (params.message) {
          prompt = `I am going to make the messages that send to other on LinkedIn as the following.\n"${params.message}"\nMake the awesome message by separating with "------------". Start email subject with "Subject: " and message with "Message: ".`;
        } else {
          prompt = `Generate the awesome messages that send to other on LinkedIn by separating with "------------". Start email subject with "Subject: " and message with "Message: ".`;
        }
        break;
      default:
        throw new HttpException("Invalid strategy", HttpStatus.BAD_REQUEST);
    }
    const text = await AI.generateMessage(prompt);
    //
    // console.log(text);

    return text
      .split(/\n------------\n/g)
      .filter((s) => s.length > 0)
      .map((s) => {
        const contents = s.split("Message:");
        if (contents.length == 1) {
          return { subject: "", message: contents[0] };
        } else {
          const subjectStartIndex = contents[0].indexOf("Subject:");
          const subject = contents[0].substring(subjectStartIndex > -1 ? subjectStartIndex + 8 : 0);
          return { subject, message: contents[1] };
        }
      });
  }
}
