import { ConfigEntity } from "../../orm/entities/config.entity";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { ScrapeEntity } from "../../orm/entities/scrape.entity";
import { ScrapeItemEntity } from "../../orm/entities/scrape-item.entity";
import { ScrapeStatusEnum } from "../../utils/types";
import { ScrapeSummaryEntity } from "../../orm/entities/scrape-summary.entity";
import { DbService } from "./db.service";
import D7api from "../../utils/d7api";
import { HttpException, HttpStatus, Logger } from "@nestjs/common";
import { SchedulerRegistry } from "@nestjs/schedule";

export class D7ApiService {
  private readonly logger = new Logger();

  constructor(
    @InjectRepository(ConfigEntity)
    private readonly configRepo: Repository<ConfigEntity>,
    @InjectRepository(ScrapeEntity)
    private readonly scrapeRepo: Repository<ScrapeEntity>,
    @InjectRepository(ScrapeItemEntity)
    private readonly scrapeItemRepo: Repository<ScrapeItemEntity>,
    @InjectRepository(ScrapeSummaryEntity)
    private readonly scrapeSummaryRepo: Repository<ScrapeSummaryEntity>,
    private readonly dbService: DbService,
    private schedulerRegistry: SchedulerRegistry,
  ) {}

  async startScrape(
    userId: number,
    params: { scrapeId: string; keyword: string; country: string; region: string; limit: number },
  ) {
    const res = await D7api.getSearch(params.keyword, params.country, params.region);
    if (res.success) {
      if (res.data.error) {
        await this._updateScrapeStatue(userId, params.scrapeId, false);
        throw new HttpException(res.data.error, HttpStatus.BAD_REQUEST);
      }

      // start cron job
      const searchId = res.data.searchid;
      const waitSeconds = res.data.wait_seconds;
      this._addTimeout(userId, params.scrapeId, searchId, params.limit, Number(waitSeconds) + 10);

      return searchId;
    } else {
      await this._updateScrapeStatue(userId, params.scrapeId, false);
      throw new HttpException(res.error_message, HttpStatus.BAD_REQUEST);
    }
  }

  _addTimeout(userId, scrapeId, searchId, limit, waitSeconds) {
    const timeout = setTimeout(() => this.getResults(userId, scrapeId, searchId, limit), waitSeconds * 1000);
    this.schedulerRegistry.addTimeout(`results_${searchId}`, timeout);
  }

  async getResults(userId: number, scrapeId: string, searchId: number, limit: number) {
    const res = await D7api.getResults(searchId);
    if (res.success) {
      if (!res.data.error) {
        const items = [];
        const records: Array<any> = res.data.slice(0, limit);
        for (const result of records) {
          items.push({
            scrapeId: scrapeId,
            title: result.name,
            website: result.website,
            address: `${result.address1}, ${result.region}, ${result.country} ${result.zip}`,
            phone: result.phone,
            email: result.email,
            linkedin: result.linkedin,
            facebook: result.facebook,
            twitter: result.twitter,
            instagram: result.instagram,
            category: result.category,
            googlestars: result.googlestars,
            googlecount: result.googlecount,
            fbstars: result.fbstars,
            fbcount: result.fbcount,
            fbpixel: result.fbpixel == "y",
            schema: result.schema == "y",
            gremarketing: result.gremarketing == "y",
            ganalytics: result.ganalytics == "y",
            lianalytics: result.lianalytics == "y",
            usesWp: result.uses_wp == "y",
            usesShopify: result.uses_shopify == "y",
            mobileFriendly: result.mobilefriendly == "y",
            googleRank: result.google_rank,
            igFollowers: result.ig_followers,
            igFollows: result.ig_follows,
            igIsBusiness: result.ig_isbusiness == "1",
            igMediaCount: result.ig_media_count,
          });
        }
        await this.scrapeItemRepo.insert(items);
        await this._updateScrapeStatue(userId, scrapeId, true);
      } else {
        this._addTimeout(userId, scrapeId, searchId, limit, 10);
      }
    } else {
      await this._updateScrapeStatue(userId, scrapeId, false);
    }
  }

  stopScrape(searchId: number) {
    this.schedulerRegistry.deleteTimeout(`results_${searchId}`);
    this.logger.warn(`job ${searchId} deleted!`);
  }

  async _updateScrapeStatue(userId: number, scrapeId: string, success: boolean) {
    const fetchedCount = await this.scrapeItemRepo
      .createQueryBuilder()
      .where("scrape_id = :scrapeId", { scrapeId })
      .getCount();
    await this.scrapeRepo.update(Number(scrapeId), {
      status: success ? ScrapeStatusEnum.Completed : ScrapeStatusEnum.Failed,
      total: fetchedCount,
    });
    await this.dbService.updateCredits(userId, fetchedCount);
  }
}
