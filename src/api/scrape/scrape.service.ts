import { HttpException, HttpStatus, Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Brackets, Repository } from "typeorm";
import { DbService } from "../common/db.service";
import { GetListDto } from "./dto/get-list.dto";
import { Pageable } from "../../utils/pageable";
import { StartScrapeDto } from "./dto/start-scrape.dto";
import { PlanType, ScrapePlatformEnum, ScrapeStatusEnum, ScrapeTypeEnum, SearchTypeEnum } from "../../utils/types";
import { ScrapeEntity } from "../../orm/entities/scrape.entity";
import { ScrapeItemEntity } from "../../orm/entities/scrape-item.entity";
import { ScrapePyService } from "../common/scrape-py-service.service";
import { UserEntity } from "../../orm/entities/user.entity";
import { getXlsxFile, isNormalField, isSocialField } from "../../utils/common";
import { D7ApiService } from "../common/d7-api.service";
import { ScrapeLinkedinItemEntity } from "../../orm/entities/scrape-linkedin-item.entity";
import { ScrapeLinkedinPersonItemEntity } from "../../orm/entities/scrape-linkedin-person-item.entity";
import { SearchLeadDto } from "./dto/search-lead.dto";
import { LeadListEntity } from "../../orm/entities/lead-list.entity";
import { LeadListLinkedinItemEntity } from "../../orm/entities/lead-list-linkedin-item.entity";
import { CreateLeadListDto } from "./dto/create-lead-list.dto";
import { DAILY_SEARCH_LIMIT } from "../../config";
import { LeadListItemEntity } from "../../orm/entities/lead-list-item.entity";
import { CampaignEntity } from "../../orm/entities/campaign.entity";
import { ScrapeItemsDto } from "./dto/scrape-items.dto";

@Injectable()
export class ScrapeService {
  private readonly logger = new Logger();

  constructor(
    @InjectRepository(UserEntity)
    private userRepo: Repository<UserEntity>,
    @InjectRepository(ScrapeEntity)
    private scrapeRepo: Repository<ScrapeEntity>,
    @InjectRepository(ScrapeItemEntity)
    private scrapeItemRepo: Repository<ScrapeItemEntity>,
    @InjectRepository(ScrapeLinkedinItemEntity)
    private scrapeLinkedinItemRepo: Repository<ScrapeLinkedinItemEntity>,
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
    private dbService: DbService,
    private scrapePyService: ScrapePyService,
    private d7Service: D7ApiService,
  ) {}

  async getList(userId: number, params: GetListDto) {
    const pageable = new Pageable(params.page);

    const builder = this.scrapeRepo.createQueryBuilder().where("user_id = :userId", { userId });

    if (params.platform) {
      builder.andWhere("platform = :platform", { platform: params.platform });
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

  async getScrape(id: number) {
    return this.scrapeRepo.findOne(id);
  }

  async getScrapeItems(userId: number, scrapeId: number, params: GetListDto) {
    const scrape = await this.scrapeRepo.findOne(scrapeId);

    const pageable = new Pageable(params.page, params.limit);

    if (scrape.platform == ScrapePlatformEnum.LinkedIn) {
      let builder;
      switch (scrape.scrapeType) {
        case ScrapeTypeEnum.Leads:
          builder = this.scrapeLinkedinPersonItemRepo
            .createQueryBuilder()
            .where("scrape_id = :scrapeId", { scrapeId: scrapeId });
          break;
        case ScrapeTypeEnum.Company:
          builder = this.scrapeLinkedinItemRepo
            .createQueryBuilder()
            .where("scrape_id = :scrapeId", { scrapeId: scrapeId });
          break;
        // builder = this.scrapeLinkedinJobItemRepo
        //   .createQueryBuilder()
        //   .where("scrape_id = :scrapeId", { scrapeId: scrapeId });
        // break;
        default:
          throw new HttpException("Invalid search type", HttpStatus.BAD_REQUEST);
      }

      if (params.search) {
        builder.andWhere("LOWER(title) like LOWER(:search)", { search: `%${params.search}%` });
      }

      const [list, count] = await builder
        .addOrderBy("created_at", "DESC")
        .skip(pageable.offset)
        .take(pageable.limit)
        .getManyAndCount();

      const { body } = this._filterFieldsByTypeOnLinkedIn(list, scrape.scrapeType);

      return {
        items: body,
        totalPages: pageable.getTotalPage(count),
        totalResults: count,
        currentPage: params.page,
        perPage: pageable.limit,
      };
    }
    const builder = this.scrapeItemRepo.createQueryBuilder().where("scrape_id = :scrapeId", { scrapeId: scrapeId });

    if (params.search) {
      builder.andWhere(
        new Brackets((subQuery) => {
          subQuery.orWhere("LOWER(title) like LOWER(:search)", { search: `%${params.search}%` });
          subQuery.orWhere("phone like :search", { search: `%${params.search}%` });
          subQuery.orWhere("email like :search", { search: `%${params.search}%` });
        }),
      );
    }

    const [list, count] = await builder
      .addOrderBy("created_at", "DESC")
      .skip(pageable.offset)
      .take(pageable.limit)
      .getManyAndCount();

    const { body } = this._filterFields(list, scrape.platform);

    return {
      items: body,
      totalPages: pageable.getTotalPage(count),
      totalResults: count,
      currentPage: params.page,
      perPage: pageable.limit,
    };
  }

  async getDownloadFile(userId: number, res) {
    const list = await this.scrapeRepo
      .createQueryBuilder()
      .select(["keyword", "country", "region", "platform", "total", "created_at"])
      .where("user_id = :userId", { userId })
      .addOrderBy("created_at", "DESC")
      .getRawMany();

    if (list.length == 0) {
      throw new HttpException("No records", HttpStatus.BAD_REQUEST);
    }

    const headers = ["Keyword", "Country", "Region", "Platform", "Total Leads", "Date"];
    const body = list.map((item) => Object.values(item));

    const buffer = getXlsxFile(headers, body);

    const scrapeXlsxFileName = `${userId}_scrapes.xlsx`;
    res.header("Content-disposition", `attachment; filename=${scrapeXlsxFileName}`);
    res.type("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    return res.send(buffer);
  }

  async getItemsDownloadFile(userId: number, scrapeId: number, res) {
    const scrape = await this.scrapeRepo.findOne(scrapeId);

    let result;
    if (scrape.platform == ScrapePlatformEnum.LinkedIn) {
      const list = await this.scrapeLinkedinPersonItemRepo
        .createQueryBuilder()
        .where("scrape_id = :scrapeId", { scrapeId })
        .addOrderBy("created_at", "ASC")
        .getMany();

      if (list.length == 0) {
        throw new HttpException("No records", HttpStatus.BAD_REQUEST);
      }

      result = this._filterFieldsToArrayLinkedIn(list);
    } else {
      const list = await this.scrapeItemRepo
        .createQueryBuilder()
        .where("scrape_id = :scrapeId", { scrapeId })
        .addOrderBy("created_at", "ASC")
        .getMany();

      if (list.length == 0) {
        throw new HttpException("No records", HttpStatus.BAD_REQUEST);
      }

      result = this._filterFieldsToArray(list, scrape.platform);
    }

    const buffer = getXlsxFile(result.headers, result.body);

    const scrapeXlsxFileName = `${userId}_scrape_${scrapeId}.xlsx`;
    res.header("Content-disposition", `attachment; filename=${scrapeXlsxFileName}`);
    res.type("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    return res.send(buffer);
  }

  async startScrape(userId: number, params: StartScrapeDto) {
    const user = await this.userRepo.findOne(userId);
    const available = await this.checkAndGetAvailableCredits(user);

    // decrease search
    user.search -= 1;
    await this.userRepo.save(user);

    switch (params.platform) {
      case ScrapePlatformEnum.All: {
        let scrape = new ScrapeEntity();
        scrape.scrapeType = ScrapeTypeEnum.Leads;
        scrape.keyword = params.keyword;
        scrape.userId = userId;
        scrape.country = params.country;
        scrape.platform = params.platform;
        scrape.region = params.region;
        scrape.searchType = SearchTypeEnum.Company;
        scrape.status = ScrapeStatusEnum.Processing;
        scrape = await this.scrapeRepo.save(scrape);

        scrape.pid = await this.d7Service.startScrape(userId, {
          scrapeId: scrape.id.toString(),
          keyword: params.keyword,
          country: params.country,
          region: params.region,
          limit: available,
        });
        scrape = await this.scrapeRepo.save(scrape);

        this.logger.log(
          `Scrape started: id: ${scrape.id}, keyword: ${params.keyword}, country: ${params.country}, region: ${params.region}, limit: ${available}, pid: ${scrape.pid}`,
        );

        return scrape;
      }
      case ScrapePlatformEnum.LinkedIn: {
        let scrape = new ScrapeEntity();
        scrape.scrapeType = params.scrapeType;
        scrape.keyword = params.keyword;
        scrape.userId = userId;
        scrape.country = params.country;
        scrape.platform = params.platform;
        scrape.searchType = params.searchType;
        scrape.region = params.region;
        scrape.regionCode = params.regionCode;
        scrape.fetchLimit = available;
        scrape.status = ScrapeStatusEnum.Waiting;
        if (scrape.searchType === SearchTypeEnum.Company) {
          scrape.industry = params.industry;
          scrape.companySize = params.companySize;
        }
        scrape = await this.scrapeRepo.save(scrape);

        return scrape;
      }
    }

    throw new HttpException("Invalid Platform", HttpStatus.BAD_REQUEST);
  }

  async stopScrape(userId: number, scrapeId: number) {
    const scrape = await this.scrapeRepo.findOne(scrapeId, { where: { userId: userId } });
    if (!scrape) {
      throw new HttpException("Invalid Request", HttpStatus.BAD_REQUEST);
    }

    await this.scrapePyService.stopScrape(scrape.pid);
    this.logger.log(`Scrape stopped: id: ${scrape.id}, pid: ${scrape.pid}`);

    await this.scrapeRepo.update(scrapeId, { status: ScrapeStatusEnum.Completed });
    return { success: true };
  }

  async updateScrapeStatus(userId: number, scrapeId: number, status: ScrapeStatusEnum) {
    const scrape = await this.scrapeRepo.findOne(scrapeId, { where: { userId: userId } });
    if (!scrape) {
      throw new HttpException("Invalid Request", HttpStatus.BAD_REQUEST);
    }

    await this.scrapeRepo.update(scrapeId, { status });
    return { success: true };
  }

  async addScrapeItems(userId: number, scrapeId: number, params: ScrapeItemsDto) {
    const scrape = await this.scrapeRepo.findOne(scrapeId, { where: { userId: userId } });
    if (!scrape) {
      throw new HttpException("Invalid Request", HttpStatus.BAD_REQUEST);
    }

    switch (scrape.scrapeType) {
      case ScrapeTypeEnum.Leads: {
        const items = [];
        for (const profile of params.profiles) {
          items.push({
            scrapeId: scrapeId,
            title: profile.name,
            website: profile.websites,
            email: profile.email,
            phoneNumber: profile.phone_number,
            twitter: profile.twitter,
            birthday: profile.birthday,
            linkedin: profile.linkedin_url,
            headline: profile.headline,
            company: profile.company,
            college: profile.college,
            location: profile.location,
            description: profile.description,
          });
        }

        await this.scrapeLinkedinPersonItemRepo.save(items);
        await this.scrapeRepo.increment({ id: scrapeId }, "total", params.profiles.length);

        break;
      }
      case ScrapeTypeEnum.Company: {
        const items = [];
        for (const profile of params.profiles) {
          items.push({
            scrapeId: scrapeId,
            title: profile.name,
            category: profile.category,
            website: profile.website,
            address: profile.address,
            image: profile.image,
            linkedin: profile.linkedin_url,
            description: profile.description,
            numEmployees: profile.num_employees,
            founded: profile.founded,
            companySize: profile.company_size,
            specialties: profile.specialties,
          });
        }

        await this.scrapeLinkedinItemRepo.save(items);
        await this.scrapeRepo.increment({ id: scrapeId }, "total", params.profiles.length);
      }
    }

    await this.dbService.updateCredits(userId, params.profiles.length);
    return { success: true };
  }

  async checkAndGetAvailableCredits(user: UserEntity) {
    // Disabled bulk search limit
    // // check bulk search
    // const numOfOngoingScraps = await this.scrapeRepo.count({ status: ScrapeStatusEnum.Processing, userId });
    // // max 3 times at a time
    // if (numOfOngoingScraps >= 3) {
    //   throw new HttpException("Bulk search is limited to a maximum of three times", HttpStatus.BAD_REQUEST);
    // }
    if (user.plan == PlanType.Free && user.search == 0) {
      throw new HttpException("Search is limited to a maximum of your plan", HttpStatus.BAD_REQUEST);
    }

    // check search daily limit
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const todayScrapeSum = await this.scrapeRepo
      .createQueryBuilder()
      .select(["COUNT(id) as search", "SUM(total) as total"])
      .where("user_id = :userId", { userId: user.id })
      .andWhere("status != 'failed'")
      .andWhere("created_at >= :today", { today })
      .getRawOne<{ search: number; total: number }>();

    // console.log(todayScrapeSum);
    this._checkScrapingLimit(todayScrapeSum.search);

    // get available credits
    return this._getAvailableCredits(user.id);
  }

  _checkScrapingLimit(scrapeCountOfDay: number) {
    if (DAILY_SEARCH_LIMIT > 0 && scrapeCountOfDay >= DAILY_SEARCH_LIMIT) {
      throw new HttpException("Daily search limited.", HttpStatus.BAD_REQUEST);
    }
  }

  async _getAvailableCredits(userId: number) {
    const user = await this.userRepo.findOne(userId);
    if (user.credits < 1) {
      throw new HttpException(
        "Credits limited. Please contact with system manager and charge credits",
        HttpStatus.BAD_REQUEST,
      );
    }
    return user.credits;
  }

  /**
   * Filter fields - "Title", "Email", "Phone", "Address", "Website", "Google", "Linkedin", "Facebook", "Twitter", "Telegram", "Instagram", "Youtube"
   * @param list
   * @param platform
   */
  _filterFields(list: Array<any>, platform: ScrapePlatformEnum) {
    const headers = [
      "Title",
      "Email",
      "Phone",
      "Address",
      "Website",
      "LinkedIn",
      "Facebook",
      "Twitter",
      "Telegram",
      "Instagram",
    ];
    const isAddingOthers = true;

    const body = list.map((item) => {
      let ret = {};
      for (const key of Object.keys(item)) {
        if (isSocialField(key) && platform != ScrapePlatformEnum.All && key != platform) {
          continue;
        }
        if (!isAddingOthers && !isNormalField(key)) {
          continue;
        }
        ret = { ...ret, [key]: item[key] };
      }
      return ret;
    });

    return { headers, body };
  }

  /**
   * Filter fields - "Title", "Website", "Category", "Address", "LinkedIn", "Image", "Description", "CompanySize", "Num Of Employees", "Founded", "Specialties"
   * @param list
   * @param searchType
   */
  _filterFieldsByTypeOnLinkedIn(list: Array<any>, scrapeType: ScrapeTypeEnum) {
    let headers = [];
    let includeKeys = [];
    switch (scrapeType) {
      case ScrapeTypeEnum.Leads:
        headers = [
          "Title",
          "Website",
          "Headline",
          "Company",
          "Education",
          "LinkedIn",
          "Email",
          "PhoneNumber",
          "Location",
          "Birthday",
          "Twitter",
          "About",
        ];
        includeKeys = [
          "id",
          "title",
          "website",
          "headline",
          "company",
          "college",
          "linkedin",
          "email",
          "phone_number",
          "location",
          "birthday",
          "twitter",
          "description",
        ];
        break;
      case ScrapeTypeEnum.Company:
        headers = [
          "Title",
          "Website",
          "Category",
          "Address",
          "LinkedIn",
          "Image",
          "Description",
          "CompanySize",
          "Num Of Employees",
          "Founded",
          "Specialties",
        ];
        includeKeys = [
          "id",
          "title",
          "website",
          "category",
          "address",
          "linkedin",
          "image",
          "description",
          "companySize",
          "numEmployees",
          "founded",
          "specialties",
        ];
    }

    const body = list.map((item) => {
      let ret = {};
      for (const key of Object.keys(item)) {
        if (!includeKeys.includes(key)) {
          continue;
        }
        ret = { ...ret, [key]: item[key] };
      }
      return ret;
    });

    return { headers, body };
  }

  /**
   * Filter fields - "Title", "Email", "Phone", "Address", "Website", "Google", "Linkedin", "Facebook", "Twitter", "Telegram", "Instagram", "Youtube"
   * @param list
   * @param platform
   */
  _filterFieldsToArray(list: Array<ScrapeItemEntity>, platform: ScrapePlatformEnum) {
    let headers = ["Title", "Email", "Phone", "Address", "Website"];
    if (platform == ScrapePlatformEnum.All || platform == ScrapePlatformEnum.LinkedIn) {
      headers.push("LinkedIn");
    }
    if (platform == ScrapePlatformEnum.All || platform == ScrapePlatformEnum.Facebook) {
      headers.push("Facebook");
    }
    if (platform == ScrapePlatformEnum.All || platform == ScrapePlatformEnum.Twitter) {
      headers.push("Twitter");
    }
    if (platform == ScrapePlatformEnum.All || platform == ScrapePlatformEnum.Telegram) {
      headers.push("Telegram");
    }
    if (platform == ScrapePlatformEnum.All || platform == ScrapePlatformEnum.Instagram) {
      headers.push("Instagram");
    }

    headers = headers.concat([
      "Category",
      "ADS",
      "Pixel",
      "Is WordPress Site",
      "Is Shopify Site",
      "Is Mobile Friendly",
      "Google Ranking",
      "Google Review",
      "Google Analytics",
      "Facebook Review",
      "LinkedIn Analytics",
    ]);

    const body = list.map((item) => {
      const ret = [];
      for (const header of headers) {
        let content: number | string = "";
        switch (header) {
          case "Title":
            content = item.title;
            break;
          case "Email":
            content = item.email ?? "";
            break;
          case "Phone":
            content = item.phone ?? "";
            break;
          case "Address":
            content = item.address ?? "";
            break;
          case "Website":
            content = item.website ?? "";
            break;
          case "LinkedIn":
            content = item.linkedin ?? "";
            break;
          case "Facebook":
            content = item.facebook ?? "";
            break;
          case "Twitter":
            content = item.twitter ?? "";
            break;
          case "Telegram":
            content = item.telegram ?? "";
            break;
          case "Instagram":
            content = item.instagram ?? "";
            break;
          case "Category":
            content = item.category ?? "";
            break;
          case "ADS":
            content = "";
            break;
          case "Pixel":
            const pixels = [];
            if (item.fbpixel) pixels.push("Facebook");
            if (item.gremarketing) pixels.push("Google");
            content = pixels.join(",");
            break;
          case "Is WordPress Site":
            content = item.usesWp ? "Yes" : "";
            break;
          case "Is Shopify Site":
            content = item.usesShopify ? "Yes" : "";
            break;
          case "Is Mobile Friendly":
            content = item.mobileFriendly ? "Yes" : "";
            break;
          case "Google Ranking":
            content = item.googleRank ?? "";
            break;
          case "Google Review":
            content = item.googlestars ? `${item.googlestars}(${item.googlecount})` : "";
            break;
          case "Google Analytics":
            content = item.ganalytics ? "Yes" : "";
            break;
          case "Facebook Review":
            content = item.fbstars ? `${item.fbstars}(${item.fbcount})` : "";
            break;
          case "LinkedIn Analytics":
            content = item.lianalytics ? "Yes" : "";
            break;
          default:
            content = "Unknown header";
        }
        ret.push(content);
      }
      return ret;
    });

    return { headers, body };
  }

  /**
   * Filter fields - "Title", "Website", "Headline", "Company", "Education", "LinkedIn", "Email", "PhoneNumber", "Location", "Birthday", "Twitter", "About"
   * @param list
   */
  _filterFieldsToArrayLinkedIn(list: Array<ScrapeLinkedinPersonItemEntity>) {
    const headers = [
      "Title",
      "Website",
      "Headline",
      "Company",
      "Education",
      "LinkedIn",
      "Email",
      "PhoneNumber",
      "Location",
      "Birthday",
      "Twitter",
      "About",
    ];

    const body = list.map((item) => {
      const ret = [];
      for (const header of headers) {
        let content: number | string = "";
        switch (header) {
          case "Title":
            content = item.title;
            break;
          case "Website":
            content = item.website ?? "";
            break;
          case "Headline":
            content = item.headline ?? "";
            break;
          case "Company":
            content = item.company ?? "";
            break;
          case "Education":
            content = item.college ?? "";
            break;
          case "LinkedIn":
            content = item.linkedin ?? "";
            break;
          case "Email":
            content = item.email ?? "";
            break;
          case "PhoneNumber":
            content = item.phoneNumber ?? "";
            break;
          case "Location":
            content = item.location ?? "";
            break;
          case "Birthday":
            content = item.birthday ?? "";
            break;
          case "Twitter":
            content = item.twitter ?? "";
            break;
          case "About":
            content = item.description ?? "";
            break;
          default:
            content = "Unknown header";
        }
        ret.push(content);
      }
      return ret;
    });

    return { headers, body };
  }

  async _createSearchLeadsQueryBuilder(
    platform: ScrapePlatformEnum,
    userId: number,
    country: string,
    keyword: string,
    companyName: string,
    regionCode: string,
  ) {
    let builder;
    switch (platform) {
      case ScrapePlatformEnum.All:
        builder = this.scrapeItemRepo
          .createQueryBuilder("si")
          .leftJoinAndSelect("si.scrape", "s")
          .where("s.userId = :userId", { userId })
          .andWhere("s.country = :country", { country: country });

        if (keyword) {
          builder.andWhere(
            new Brackets((subQuery) => {
              subQuery.orWhere("LOWER(s.keyword) like LOWER(:search)", { search: `%${keyword}%` });
              subQuery.orWhere("LOWER(si.title) like LOWER(:search)", { search: `%${keyword}%` });
              subQuery.orWhere("LOWER(si.category) like LOWER(:search)", { search: `%${keyword}%` });
            }),
          );
        }

        if (companyName) {
          builder.andWhere("LOWER(si.company) like LOWER(:company)", { company: `%${companyName}%` });
        }

        break;
      case ScrapePlatformEnum.LinkedIn:
        builder = this.scrapeLinkedinPersonItemRepo
          .createQueryBuilder("si")
          .leftJoinAndSelect("si.scrape", "s")
          .where("s.userId = :userId", { userId })
          .andWhere("s.country = :country", { country: country });

        if (keyword) {
          builder.andWhere(
            new Brackets((subQuery) => {
              subQuery.orWhere("LOWER(s.keyword) like LOWER(:search)", { search: `%${keyword}%` });
              subQuery.orWhere("LOWER(si.headline) like LOWER(:search)", { search: `%${keyword}%` });
              subQuery.orWhere("LOWER(si.company) like LOWER(:search)", { search: `%${keyword}%` });
              subQuery.orWhere("LOWER(si.college) like LOWER(:search)", { search: `%${keyword}%` });
            }),
          );
        }

        if (companyName) {
          builder.andWhere("LOWER(si.company) like LOWER(:company)", { company: `%${companyName}%` });
        }
        break;
      default:
        throw new HttpException("Invalid platform", HttpStatus.BAD_REQUEST);
    }

    if (regionCode) {
      builder.andWhere("s.regionCode = :regionCode", { regionCode: regionCode });
    }

    return builder;
  }

  async searchLeads(userId: number, params: SearchLeadDto) {
    const pageable = new Pageable(params.page, params.rowsPerPage);

    const builder = await this._createSearchLeadsQueryBuilder(
      params.platform,
      userId,
      params.country,
      params.keyword,
      params.companyName,
      params.regionCode,
    );

    const [list, count] = await builder
      .addOrderBy("si.createdAt", "DESC")
      .skip(pageable.offset)
      .take(pageable.limit)
      .getManyAndCount();

    return {
      platform: params.platform,
      items: list,
      totalPages: pageable.getTotalPage(count),
      totalResults: count,
      currentPage: params.page,
    };
  }

  async getLeadList(userId: number, params: GetListDto) {
    const pageable = new Pageable(params.page);

    const [list, count] = await this.leadListRepo
      .createQueryBuilder()
      .where("user_id = :userId", { userId })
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

  async createLeadList(userId: number, params: CreateLeadListDto) {
    const builder = await this._createSearchLeadsQueryBuilder(
      params.platform,
      userId,
      params.country,
      params.keyword,
      params.companyName,
      params.regionCode,
    );

    if (!params.selectAll) {
      builder.andWhere("si.id IN (:...ids)", { ids: params.selectedIds });
    }

    const [list, count] = await builder.addOrderBy("si.createdAt", "DESC").getManyAndCount();

    if (count < 1) {
      throw new HttpException("Not found leads", HttpStatus.BAD_REQUEST);
    }

    let leadList = new LeadListEntity();
    leadList.listName = params.name;
    leadList.userId = userId;
    leadList.keyword = params.keyword;
    leadList.country = params.country;
    leadList.region = params.region;
    leadList.regionCode = params.regionCode;
    leadList.company = params.companyName;
    leadList.keyword = params.keyword;
    leadList.platform = params.platform;
    leadList.total = 0;
    leadList = await this.leadListRepo.save(leadList);

    const leadListItems = [];
    switch (params.platform) {
      case ScrapePlatformEnum.All:
        for (const item of list) {
          const leadListItem = new LeadListItemEntity();
          leadListItem.leadListId = leadList.id;
          leadListItem.scrapeItemId = item.id;
          leadListItems.push(leadListItem);
        }
        await this.leadListItemRepo.save(leadListItems);
        break;
      case ScrapePlatformEnum.LinkedIn:
        for (const item of list) {
          const leadListItem = new LeadListLinkedinItemEntity();
          leadListItem.leadListId = leadList.id;
          leadListItem.scrapeLinkedinPersonItemId = item.id;
          leadListItems.push(leadListItem);
        }
        await this.leadListLinkedinItemRepo.save(leadListItems);
        break;
    }

    leadList.total = count;
    await this.leadListRepo.save(leadList);

    return { success: true };
  }

  async deleteLeadList(userId: number, id: number) {
    const leadList = await this.leadListRepo.findOne(id, { where: { userId } });
    if (!leadList) {
      throw new HttpException("Invalid lead list", HttpStatus.BAD_REQUEST);
    }
    const campaigns = await this.campaignRepo.find({ leadListId: id });
    if (campaigns.length > 0) {
      throw new HttpException("Lead list is using now in campaigns", HttpStatus.BAD_REQUEST);
    }

    switch (leadList.platform) {
      case ScrapePlatformEnum.All:
        await this.leadListItemRepo.delete({ leadListId: id });
        await this.leadListRepo.delete(id);
        break;
      case ScrapePlatformEnum.LinkedIn:
        await this.leadListLinkedinItemRepo.delete({ leadListId: id });
        await this.leadListRepo.delete(id);
        break;
    }

    return { success: true };
  }

  async getLeadListItems(userId: number, id: number, params: GetListDto) {
    const pageable = new Pageable(params.page, params.limit);

    const leadList = await this.leadListRepo.findOne(id, { where: { userId } });
    if (!leadList) {
      return {
        items: [],
        totalPages: 0,
        totalResults: 0,
        currentPage: 1,
      };
    }

    let builder;
    switch (leadList.platform) {
      case ScrapePlatformEnum.All:
        builder = this.leadListItemRepo
          .createQueryBuilder("li")
          .leftJoinAndSelect("li.scrapeItem", "lil")
          .where("li.leadListId = :id", { id });

        if (params.search) {
          builder.andWhere(
            new Brackets((subQuery) => {
              subQuery.orWhere("LOWER(li.title) like LOWER(:search)", { search: `%${params.search}%` });
              subQuery.orWhere("LOWER(li.company) like LOWER(:search)", { search: `%${params.search}%` });
              subQuery.orWhere("LOWER(li.location) like LOWER(:search)", { search: `%${params.search}%` });
            }),
          );
        }
        break;
      case ScrapePlatformEnum.LinkedIn:
        builder = this.leadListLinkedinItemRepo
          .createQueryBuilder("li")
          .leftJoinAndSelect("li.scrapeLinkedinPersonItem", "lil")
          .where("li.leadListId = :id", { id });

        if (params.search) {
          builder.andWhere(
            new Brackets((subQuery) => {
              subQuery.orWhere("LOWER(li.title) like LOWER(:search)", { search: `%${params.search}%` });
              subQuery.orWhere("LOWER(li.company) like LOWER(:search)", { search: `%${params.search}%` });
              subQuery.orWhere("LOWER(li.location) like LOWER(:search)", { search: `%${params.search}%` });
            }),
          );
        }
        break;
      default:
        throw new HttpException("Invalid platform", HttpStatus.BAD_REQUEST);
    }

    const [list, count] = await builder.skip(pageable.offset).take(pageable.limit).getManyAndCount();

    return {
      platform: leadList.platform,
      items: list,
      totalPages: pageable.getTotalPage(count),
      totalResults: count,
      currentPage: params.page,
    };
  }
}
