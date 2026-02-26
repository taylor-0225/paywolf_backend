import { BetaAnalyticsDataClient } from "@google-analytics/data";

export default class GoogleAnalytics4 {
  private static readonly ga4PropertyId = "415601654";
  private static readonly client = new BetaAnalyticsDataClient();

  private static async _getReport(
    dimensions: Array<{ name: string }>,
    metrics: Array<{ name: string }>,
    fromDate?: string,
    toDate?: string,
  ) {
    try {
      const [response] = await this.client.runReport({
        property: `properties/${this.ga4PropertyId}`,
        dateRanges: [
          {
            startDate: fromDate ?? "2023-01-01",
            endDate: toDate ?? "today",
          },
        ],
        dimensions,
        metrics,
      });

      return response.rows;
    } catch (e) {
      // TODO log
      console.log("GA4 call failed: ", e);
      return [];
    }
  }

  static async getDeviceSummary(fromDate: string, toDate: string) {
    const rows = await this._getReport([{ name: "deviceCategory" }], [{ name: "activeUsers" }], fromDate, toDate);
    const ret = [];
    rows.forEach((row) => {
      const device = row.dimensionValues[0].value;
      const activeUsers = row.metricValues[0].value;
      ret.push({
        device,
        users: activeUsers,
      });
    });
    return ret;
  }

  static async getCountrySummary(fromDate: string, toDate: string) {
    const rows = await this._getReport([{ name: "country" }], [{ name: "activeUsers" }], fromDate, toDate);
    const ret = [];
    let total = 0;
    rows.forEach((row) => {
      const country = row.dimensionValues[0].value;
      const activeUsers = Number(row.metricValues[0].value);
      ret.push({
        country,
        users: activeUsers,
        percent: 0,
      });
      total += activeUsers;
    });

    for (const record of ret) {
      record.percent = Math.floor((record.users * 100) / total);
    }

    return ret;
  }

  static async getSessionSummary(lastFromDate: string, fromDate: string, toDate: string) {
    const lastWeekRows = await this._getReport(
      [],
      [{ name: "sessions" }, { name: "totalUsers" }, { name: "averageSessionDuration" }],
      lastFromDate,
      fromDate,
    );
    const lastWeekSessions = Number(lastWeekRows[0]?.metricValues[0]?.value ?? 0);
    const lastWeekTotalUsers = Number(lastWeekRows[0]?.metricValues[1]?.value ?? 0);
    const lastWeekTotalTime = Math.floor(Number(lastWeekRows[0]?.metricValues[2]?.value ?? 0) / 60);

    const rows = await this._getReport(
      [],
      [{ name: "sessions" }, { name: "totalUsers" }, { name: "averageSessionDuration" }],
      fromDate,
      toDate,
    );
    const currentWeekSessions = Number(rows[0]?.metricValues[0]?.value ?? 0);
    const currentWeekTotalUsers = Number(rows[0]?.metricValues[1]?.value ?? 0);
    const currentWeekTotalTime = Math.floor(Number(rows[0]?.metricValues[2]?.value ?? 0) / 60);

    return {
      lastWeekSessions,
      lastWeekTotalUsers,
      lastWeekTotalTime,
      currentWeekSessions,
      currentWeekTotalUsers,
      currentWeekTotalTime,
    };
  }

  static async getTotalSummary(fromDate: string, toDate: string) {
    const rows = await this._getReport([], [{ name: "totalRevenue" }, { name: "totalUsers" }], fromDate, toDate);
    const totalRevenue = Number(rows[0]?.metricValues[0]?.value ?? 0);
    const totalUsers = Number(rows[0]?.metricValues[1]?.value ?? 0);

    return { totalRevenue, totalUsers };
  }
}
