import { Controller, Get, Query } from "@nestjs/common";
import { DashboardService } from "./dashboard.service";
import { Roles } from "../auth/auth.decorator";
import { ADMIN_ROLE } from "../auth/constants";
import { SummaryDto } from "./dto/summary.dto";

@Controller({
  path: "api/dashboard",
})
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Roles(ADMIN_ROLE)
  @Get("admin_summary")
  getAdminSummary(@Query() params: SummaryDto) {
    return this.dashboardService.getList(params.mode);
  }
}
