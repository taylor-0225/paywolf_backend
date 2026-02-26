import { Body, Controller, Get, Param, Post, Query, Request } from "@nestjs/common";
import { CampaignService } from "./campaign.service";
import { Roles } from "../auth/auth.decorator";
import { CLIENT_ROLE } from "../auth/constants";
import { GetListDto } from "./dto/get-list.dto";
import { GenerateMessageDto } from "./dto/generate-message.dto";
import { CreateDto } from "./dto/create.dto";
import { UpdateDto } from "./dto/update.dto";
import { UpdateStatusDto } from "./dto/update-status.dto";
import { UpdateDoneDto } from "./dto/update-done.dto";

@Controller({
  path: "api/campaign",
})
export class CampaignController {
  constructor(private readonly campaignService: CampaignService) {}

  @Roles(CLIENT_ROLE)
  @Get("/")
  getList(@Request() req, @Query() params: GetListDto) {
    return this.campaignService.getCampaignList(req.user.id, params);
  }

  @Roles(CLIENT_ROLE)
  @Get("/:id")
  getCampaign(@Request() req, @Param("id") id) {
    return this.campaignService.getCampaign(req.user.id, id);
  }

  @Roles(CLIENT_ROLE)
  @Post("")
  createCampaign(@Request() req, @Body() params: CreateDto) {
    return this.campaignService.createCampaign(req.user.id, params);
  }

  // @Roles(CLIENT_ROLE)
  @Roles(CLIENT_ROLE)
  @Post("/message_with_ai")
  generateMessageByChatGpt(@Body() params: GenerateMessageDto) {
    return this.campaignService.generateMessageByChatGpt(params);
  }

  @Roles(CLIENT_ROLE)
  @Post("/:id")
  changeCampaign(@Request() req, @Param("id") id, @Body() params: UpdateDto) {
    return this.campaignService.changeCampaign(req.user.id, id, params);
  }

  @Roles(CLIENT_ROLE)
  @Post("/:id/status")
  updateCampaignStatus(@Request() req, @Param("id") id, @Body() params: UpdateStatusDto) {
    return this.campaignService.updateCampaignStatus(req.user.id, id, params.status);
  }

  @Roles(CLIENT_ROLE)
  @Post("/:id/done")
  updateCampaignDone(@Request() req, @Param("id") id, @Body() params: UpdateDoneDto) {
    return this.campaignService.updateCampaignDone(req.user.id, id, params.done);
  }
}
