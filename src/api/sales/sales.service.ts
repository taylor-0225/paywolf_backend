import { HttpException, HttpStatus, Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { MoreThan, Repository } from "typeorm";
import { SaleSummaryEntity } from "../../orm/entities/sale-summary.entity";
import { InvoiceState, PaymentMethod } from "../../utils/types";
import * as moment from "moment/moment";
import { GetHistoryDto } from "./dto/get-history.dto";
import { Pageable } from "../../utils/pageable";
import { getXlsxFile } from "../../utils/common";
import { DbService } from "../common/db.service";
import Paddle from "../../utils/paddle";

@Injectable()
export class SalesService {
  private readonly logger = new Logger();

  constructor(
    @InjectRepository(SaleSummaryEntity)
    private saleSummaryRepo: Repository<SaleSummaryEntity>,
    private readonly dbService: DbService,
  ) {}

  async getRecentSales() {
    return this.saleSummaryRepo.createQueryBuilder().addOrderBy("created_at", "DESC").take(6).getMany();
  }

  async getHistoryList(params: GetHistoryDto) {
    const pageable = new Pageable(params.page, params.limit);
    const builder = this.saleSummaryRepo.createQueryBuilder("s").leftJoinAndSelect("s.user", "su");

    if (params.mode == "month") {
      builder.where("s.billingDate >= :fromDate", { fromDate: moment().subtract(1, "month") });
    } else if (params.mode == "year") {
      builder.where("s.billingDate >= :fromDate", { fromDate: moment().subtract(1, "year") });
    }

    if (params.search) {
      builder.andWhere("s.invoiceId like :search", { search: `%${params.search}%` });
    }

    const [list, count] = await builder
      .addOrderBy("s.createdAt", "DESC")
      .take(pageable.offset)
      .take(pageable.limit)
      .getManyAndCount();

    return {
      items: list,
      totalPages: pageable.getTotalPage(count),
      totalResults: count,
      currentPage: params.page,
    };
  }

  async getClientHistoryList(userId: number, params: GetHistoryDto) {
    const pageable = new Pageable(params.page, params.limit);
    const builder = this.saleSummaryRepo
      .createQueryBuilder("s")
      .leftJoinAndSelect("s.user", "su")
      .where("s.userId = :userId", { userId });

    if (params.mode == "month") {
      builder.andWhere("s.billingDate >= :fromDate", { fromDate: moment().subtract(1, "month") });
    } else if (params.mode == "year") {
      builder.andWhere("s.billingDate >= :fromDate", { fromDate: moment().subtract(1, "year") });
    }

    const [list, count] = await builder
      .addOrderBy("s.billingDate", "DESC")
      .take(pageable.offset)
      .take(pageable.limit)
      .getManyAndCount();

    return {
      items: list,
      totalPages: pageable.getTotalPage(count),
      totalResults: count,
      currentPage: params.page,
    };
  }

  async getSummary(mode: string) {
    let lastFromTime, fromTime;
    let salesSort;
    switch (mode) {
      case "day":
        lastFromTime = moment().subtract(2, "days");
        fromTime = moment().subtract(1, "day");
        salesSort = "TO_CHAR(created_at, 'YYYY-MM-DD')";
        break;
      case "week":
        lastFromTime = moment().subtract(2, "weeks");
        fromTime = moment().subtract(1, "week");
        salesSort = "TO_CHAR(created_at, 'YYYY-MM-DD')";
        break;
      case "month":
        lastFromTime = moment().subtract(2, "months");
        fromTime = moment().subtract(1, "month");
        salesSort = "TO_CHAR(created_at, 'YYYY WW')";
        break;
      case "year":
        lastFromTime = moment().subtract(2, "years");
        fromTime = moment().subtract(1, "year");
        salesSort = "TO_CHAR(created_at, 'YYYY-MM-00')";
        break;
    }

    const totalOrder = await this.saleSummaryRepo.count({ createdAt: MoreThan(fromTime) });
    const lastWeekOrder = await this.saleSummaryRepo
      .createQueryBuilder()
      .select("COUNT(id) as count")
      .where("created_at >= :lastFromTime", { lastFromTime })
      .where("created_at < :fromTime", { fromTime })
      .getRawOne<{ count: number }>();

    const totalSummary = await this.saleSummaryRepo
      .createQueryBuilder()
      .select("SUM(amount) as total, status")
      .where("created_at >= :fromTime", { fromTime })
      .groupBy("status")
      .getRawMany();
    const lastWeekSummary = await this.saleSummaryRepo
      .createQueryBuilder()
      .select("SUM(amount) as total, status")
      .where("created_at >= :lastFromTime", { lastFromTime })
      .where("created_at < :fromTime", { fromTime })
      .groupBy("status")
      .getRawMany();

    const salesData = await this.saleSummaryRepo
      .createQueryBuilder()
      .select(`SUM(amount) as sales, COUNT(id) as orders, ${salesSort} as sort`)
      .where("created_at >= :fromDate", { fromDate: lastFromTime })
      .groupBy("sort")
      .orderBy("sort", "DESC")
      .getRawMany();

    return {
      totalOrder,
      lastWeekOrder: lastWeekOrder.count,
      totalSummary,
      lastWeekSummary,
      salesData,
    };
  }

  async getHistoryDownloadFile(res) {
    const list = await this.saleSummaryRepo
      .createQueryBuilder("s")
      .leftJoinAndSelect("s.user", "su")
      .select([
        "su.firstName as firstname",
        "su.lastName as lastname",
        "su.email as email",
        "su.phone as phonenumber",
        "s.invoiceId as invoice",
        "s.productName as product",
        "s.amount as total",
        "s.status as status",
        "s.createdAt as date",
      ])
      .where("s.createdAt >= :fromDate", { fromDate: moment().subtract(1, "month") })
      .addOrderBy("s.createdAt", "DESC")
      .getRawMany();

    if (list.length == 0) {
      throw new HttpException("No records", HttpStatus.BAD_REQUEST);
    }

    const headers = [
      "First Name",
      "Last Name",
      "Email",
      "PhoneNumber",
      "InvoiceId",
      "Product Name",
      "Price",
      "Status",
      "Date",
    ];
    const body = list.map((item) => Object.values(item));

    const buffer = getXlsxFile(headers, body);

    const scrapeXlsxFileName = `sales_history.xlsx`;
    res.header("Content-disposition", `attachment; filename=${scrapeXlsxFileName}`);
    res.type("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    return res.send(buffer);
  }

  async getInvoiceUrl(invoiceId: string) {
    const sale = await this.saleSummaryRepo.findOne({ invoiceId });
    if (!sale) {
      throw new HttpException("Invalid invoice", HttpStatus.BAD_REQUEST);
    }

    // Paddle
    if (sale.transactionId) {
      const res = await Paddle.getInvoiceUrl(sale.transactionId);
      if (res.success) {
        return res.data.data.url;
      }
    } else {
      return sale.uploadFileName;
    }
    throw new HttpException("Invalid invoice", HttpStatus.BAD_REQUEST);
  }
}
