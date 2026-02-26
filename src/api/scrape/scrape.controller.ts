import { Controller, Get, Param, Request, Query, Post, Body, Response } from "@nestjs/common";
import { ScrapeService } from "./scrape.service";
import { Roles } from "../auth/auth.decorator";
import { CLIENT_ROLE } from "../auth/constants";
import { GetListDto } from "./dto/get-list.dto";
import { StartScrapeDto } from "./dto/start-scrape.dto";
import { SearchLeadDto } from "./dto/search-lead.dto";
import { CreateLeadListDto } from "./dto/create-lead-list.dto";
import { UpdateStatusDto } from "./dto/update-status.dto";
import { ScrapeItemsDto } from "./dto/scrape-items.dto";

@Controller({
  path: "api/scrape",
})
export class ScrapeController {
  constructor(private readonly scrapeService: ScrapeService) {}

  @Roles(CLIENT_ROLE)
  @Get("")
  getList(@Request() req, @Query() params: GetListDto) {
    return this.scrapeService.getList(req.user.id, params);
  }

  @Roles(CLIENT_ROLE)
  @Get("/download")
  getDownloadFile(@Request() req, @Response() res) {
    return this.scrapeService.getDownloadFile(req.user.id, res);
  }

  @Roles(CLIENT_ROLE)
  @Post("/start")
  startScrape(@Request() req, @Body() params: StartScrapeDto) {
    return this.scrapeService.startScrape(req.user.id, params);
  }

  @Roles(CLIENT_ROLE)
  @Get("/:id")
  getScrape(@Param("id") id) {
    return this.scrapeService.getScrape(id);
  }

  @Roles(CLIENT_ROLE)
  @Get("/:id/download")
  getItemsDownloadFile(@Request() req, @Param("id") id, @Response() res) {
    return this.scrapeService.getItemsDownloadFile(req.user.id, id, res);
  }

  @Roles(CLIENT_ROLE)
  @Get("/:id/items")
  getScrapeItems(@Request() req, @Param("id") id, @Query() params: GetListDto) {
    return this.scrapeService.getScrapeItems(req.user.id, id, params);
  }

  @Roles(CLIENT_ROLE)
  @Post("/:id/end")
  stopScrape(@Request() req, @Param("id") id) {
    return this.scrapeService.stopScrape(req.user.id, id);
  }

  @Roles(CLIENT_ROLE)
  @Post("/:id/status")
  updateScrapeStatus(@Request() req, @Param("id") id, @Body() params: UpdateStatusDto) {
    return this.scrapeService.updateScrapeStatus(req.user.id, id, params.status);
  }

  @Roles(CLIENT_ROLE)
  @Post("/:id/leads")
  addScrapeItems(@Request() req, @Param("id") id, @Body() params: ScrapeItemsDto) {
    return this.scrapeService.addScrapeItems(req.user.id, id, params);
  }

  @Roles(CLIENT_ROLE)
  @Post("/lead/search")
  searchLeads(@Request() req, @Body() params: SearchLeadDto) {
    return this.scrapeService.searchLeads(req.user.id, params);
  }

  @Roles(CLIENT_ROLE)
  @Get("/lead/list")
  getLeadList(@Request() req, @Query() params: GetListDto) {
    return this.scrapeService.getLeadList(req.user.id, params);
  }

  @Roles(CLIENT_ROLE)
  @Post("/lead/list")
  createLeadList(@Request() req, @Body() params: CreateLeadListDto) {
    return this.scrapeService.createLeadList(req.user.id, params);
  }

  @Roles(CLIENT_ROLE)
  @Post("/lead/list/:id/delete")
  deleteLeadList(@Request() req, @Param("id") id) {
    return this.scrapeService.deleteLeadList(req.user.id, id);
  }

  @Roles(CLIENT_ROLE)
  @Get("/lead/:id/items")
  getLeadListItems(@Request() req, @Param("id") id, @Query() params: GetListDto) {
    return this.scrapeService.getLeadListItems(req.user.id, id, params);
  }
}
