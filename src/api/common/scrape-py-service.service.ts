import { ConfigEntity } from "../../orm/entities/config.entity";
import { Repository } from "typeorm";
import { InjectRepository } from "@nestjs/typeorm";
import { ScrapeEntity } from "../../orm/entities/scrape.entity";
import { ScrapeItemEntity } from "../../orm/entities/scrape-item.entity";
import { spawn } from "child_process";
import kill from "tree-kill";
import { ScrapeStatusEnum } from "../../utils/types";
import { ScrapeSummaryEntity } from "../../orm/entities/scrape-summary.entity";
import { DbService } from "./db.service";

export class ScrapePyService {
  private readonly pythonScript = "/home/ubuntu/ScrapeScript/scrapper.py";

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
  ) {}

  startScrape(
    userId: number,
    params: { scrapeId: string; keyword: string; limit: string; country: string; region?: string },
  ) {
    const location = params.region ? `${params.region}, ${params.country}` : params.country;

    const command = `${this.pythonScript} ${params.scrapeId} "${params.keyword}" "${location}" "${params.country}" ${params.limit}`;
    // python3 .\scrapper.py 1 "AI" "Dallas Texas, United States" "United States" 10
    const scriptExecution = spawn("python3", [command], { shell: true });

    // Handle normal output
    scriptExecution.stdout.on("data", (data) => {
      console.log("-- output: ", new TextDecoder().decode(data));
    });

    // Handle error output
    scriptExecution.stderr.on("data", (data) => {
      // As said before, convert the Uint8Array to a readable string.
      console.log("*** error:", new TextDecoder().decode(data));
    });

    scriptExecution.on("exit", (code) => {
      this._updateScrapeStatue(userId, params.scrapeId, code == 0).then();
    });

    return scriptExecution.pid;
  }

  stopScrape(pid: number) {
    kill(pid);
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
