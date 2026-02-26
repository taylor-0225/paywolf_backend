import { Injectable, Logger } from "@nestjs/common";
import { DbService } from "../common/db.service";
import GoogleAnalytics4 from "../../utils/ga4";
import * as moment from "moment/moment";

@Injectable()
export class DashboardService {
  private readonly logger = new Logger();
  constructor(private dbService: DbService) {}

  async getList(mode: string) {
    const toDate = moment().format("YYYY-MM-DD");
    let lastFromDate, fromDate;
    switch (mode) {
      case "day":
        lastFromDate = moment().subtract(2, "days").format("YYYY-MM-DD");
        fromDate = moment().subtract(1, "day").format("YYYY-MM-DD");
        break;
      case "week":
        lastFromDate = moment().subtract(2, "weeks").format("YYYY-MM-DD");
        fromDate = moment().subtract(1, "week").format("YYYY-MM-DD");
        break;
      case "month":
        lastFromDate = moment().subtract(2, "months").format("YYYY-MM-DD");
        fromDate = moment().subtract(1, "month").format("YYYY-MM-DD");
        break;
      case "year":
        lastFromDate = moment().subtract(2, "years").format("YYYY-MM-DD");
        fromDate = moment().subtract(1, "year").format("YYYY-MM-DD");
        break;
    }

    const locationSummary = await GoogleAnalytics4.getCountrySummary(fromDate, toDate);
    const deviceSummary = await GoogleAnalytics4.getDeviceSummary(fromDate, toDate);
    const weekSummary = await GoogleAnalytics4.getSessionSummary(lastFromDate, fromDate, toDate);
    const totalSummary = await this.dbService.getUsersSummary();
    return {
      weekSummary,
      totalSummary,
      locationSummary,
      deviceSummary,
    };
  }
}
