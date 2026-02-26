import { Request, Controller, Get, Param, Query, Response } from "@nestjs/common";
import { SalesService } from "./sales.service";
import { Roles } from "../auth/auth.decorator";
import { ADMIN_ROLE, CLIENT_ROLE } from "../auth/constants";
import { GetHistoryDto } from "./dto/get-history.dto";
import { SummaryDto } from "./dto/summary.dto";

@Controller({
  path: "api/sales",
})
export class SalesController {
  constructor(private readonly salesService: SalesService) {}

  @Roles(ADMIN_ROLE)
  @Get("/recent")
  getList() {
    return this.salesService.getRecentSales();
  }

  @Roles(ADMIN_ROLE)
  @Get("/summary")
  getSalesSummary(@Query() params: SummaryDto) {
    return this.salesService.getSummary(params.mode);
  }

  @Roles(CLIENT_ROLE)
  @Get("/history/client")
  getClientHistory(@Request() req, @Query() params: GetHistoryDto) {
    return this.salesService.getClientHistoryList(req.user.id, params);
  }

  @Roles(ADMIN_ROLE)
  @Get("/history")
  getHistory(@Query() params: GetHistoryDto) {
    return this.salesService.getHistoryList(params);
  }

  @Roles(ADMIN_ROLE)
  @Get("/history/download")
  getHistoryDownloadFile(@Response() res) {
    return this.salesService.getHistoryDownloadFile(res);
  }

  @Get("/invoice/:id")
  getInvoiceUrl(@Param("id") id) {
    return this.salesService.getInvoiceUrl(id);
  }
}
