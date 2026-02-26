import { ConfigEntity } from "../../orm/entities/config.entity";
import { In, Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { UserEntity } from "../../orm/entities/user.entity";
import { NotificationEntity } from "../../orm/entities/notification.entity";
import { NotificationCategoryType } from "../../utils/types";
import { ScrapeEntity } from "../../orm/entities/scrape.entity";
import { ScrapeSummaryEntity } from "../../orm/entities/scrape-summary.entity";
import { getCurrentMonthDate } from "../../utils/common";
import { CacheService } from "./cache-service";
import { SaleSummaryEntity } from "../../orm/entities/sale-summary.entity";
import { ScrapeItemEntity } from "../../orm/entities/scrape-item.entity";
import { CampaignEntity } from "../../orm/entities/campaign.entity";
import { LeadListEntity } from "../../orm/entities/lead-list.entity";
import { LeadListLinkedinItemEntity } from "../../orm/entities/lead-list-linkedin-item.entity";
import { LeadListItemEntity } from "../../orm/entities/lead-list-item.entity";
import { ScrapeLinkedinPersonItemEntity } from "../../orm/entities/scrape-linkedin-person-item.entity";

export class DbService {
  constructor(
    @InjectRepository(ConfigEntity)
    private readonly configRepo: Repository<ConfigEntity>,
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
    @InjectRepository(NotificationEntity)
    private readonly notificationRepo: Repository<NotificationEntity>,
    @InjectRepository(ScrapeEntity)
    private readonly scrapeRepo: Repository<ScrapeEntity>,
    @InjectRepository(ScrapeItemEntity)
    private readonly scrapeItemRepo: Repository<ScrapeItemEntity>,
    @InjectRepository(ScrapeSummaryEntity)
    private readonly scrapeSummaryRepo: Repository<ScrapeSummaryEntity>,
    @InjectRepository(SaleSummaryEntity)
    private readonly salesSummaryRepo: Repository<SaleSummaryEntity>,
    @InjectRepository(ScrapeLinkedinPersonItemEntity)
    private scrapeLinkedinPersonItemRepo: Repository<ScrapeLinkedinPersonItemEntity>,
    @InjectRepository(CampaignEntity)
    private campaignRepo: Repository<CampaignEntity>,
    @InjectRepository(LeadListEntity)
    private leadListRepo: Repository<LeadListEntity>,
    @InjectRepository(LeadListLinkedinItemEntity)
    private leadListLinkedinItemRepo: Repository<LeadListLinkedinItemEntity>,
    @InjectRepository(LeadListItemEntity)
    private leadListItemRepo: Repository<LeadListItemEntity>,
    private readonly cacheService: CacheService,
  ) {}

  async getConfigCache(name: string) {
    return this.configRepo.findOne({
      where: {
        name,
      },
    });
  }

  async upsertConfigCache(config: { name: string; value: string }) {
    return this.configRepo.createQueryBuilder().insert().values(config).orUpdate(["value"], ["name"]).execute();
  }

  async getUsersSummary() {
    const totalUsers = await this.userRepo.count();
    // const totalRevenue = await this.userRepo.count({
    //   where: { plan: In([PlanEnum.Starter, PlanEnum.Agency, PlanEnum.Ultimate]) },
    // });
    return {
      totalUsers,
      totalRevenue: totalUsers,
    };
  }

  async getDashboardSummary(userId: number) {
    const user = await this.userRepo.findOne(userId);
    const sum = await this.scrapeSummaryRepo
      .createQueryBuilder()
      .select("sum(total_credits) as total")
      .andWhere("user_id = :userId", { userId })
      .getRawOne<{ total: number | null }>();

    const recentScrapes = await this.scrapeRepo
      .createQueryBuilder()
      .addOrderBy("created_at", "DESC")
      .andWhere("user_id = :userId", { userId })
      .take(5)
      .getMany();

    const currentMonth = getCurrentMonthDate();
    const summary = await this.scrapeSummaryRepo.findOne({ userId, month: currentMonth });
    const thisMonthGeneratedCredits = summary?.totalCredits ?? 0;

    return {
      totalCredits: user.credits,
      totalGeneratedCredits: sum.total ?? 0,
      thisMonthGeneratedCredits,
      recentScrapes,
    };
  }

  async getNotificationByUserId(userId: number) {
    return this.notificationRepo.find({ userId });
  }

  async getNotification(id: number) {
    return this.notificationRepo.findOne(id);
  }

  async removeNotification(id: number) {
    return this.notificationRepo.delete(id);
  }

  async removeNotificationByUserId(userId: number) {
    return this.notificationRepo.delete({ userId });
  }

  async createNotification(userId: number, category: NotificationCategoryType, title: string, description: string) {
    const notification = new NotificationEntity();
    notification.category = category;
    notification.title = title;
    notification.description = description;
    notification.userId = userId;

    return this.notificationRepo.save(notification);
  }

  async getNotificationSettings(userId: number) {
    const notificationConfigKey = `notification_config_${userId}`;
    const config = await this.getConfigCache(notificationConfigKey);
    if (!config) {
      return {};
    }
    return JSON.parse(config.value);
  }

  async setNotificationSettings(userId: number, settings: any) {
    const notificationConfigKey = `notification_config_${userId}`;
    await this.upsertConfigCache({ name: notificationConfigKey, value: JSON.stringify(settings) });
    return { success: true };
  }

  async updateCredits(userId: number, usedCredits: number) {
    const currentMonth = getCurrentMonthDate();
    let summary = await this.scrapeSummaryRepo.findOne({ userId, month: currentMonth });
    if (!summary) {
      summary = new ScrapeSummaryEntity();
      summary.userId = userId;
      summary.month = currentMonth;
      summary.totalCredits = usedCredits;
    } else {
      summary.totalCredits += usedCredits;
    }
    await this.scrapeSummaryRepo.save(summary);
    await this.userRepo.decrement({ id: userId }, "credits", usedCredits);
  }

  async deleteUser(userId: number) {
    await this.notificationRepo.delete({ userId });
    await this.scrapeSummaryRepo.delete({ userId });
    await this.salesSummaryRepo.delete({ userId });
    await this.scrapeRepo.delete({ userId });
    await this.campaignRepo.delete({ userId });

    await this.userRepo.delete(userId);
  }

  LINKEDIN_AUTH_CONFIG_KEY = "linkedin_auth_config";

  async getLinkedinAuthConfig(userId: number) {
    const key = `${this.LINKEDIN_AUTH_CONFIG_KEY}_${userId}`;
    const config = await this.getConfigCache(key);
    if (config) {
      return JSON.parse(config.value);
    }

    return { active: false };
  }

  async setLinkedinAuthConfig(userId: string, config: any) {
    const key = `${this.LINKEDIN_AUTH_CONFIG_KEY}_${userId}`;
    this.upsertConfigCache({ name: key, value: JSON.stringify(config) });
  }
}
