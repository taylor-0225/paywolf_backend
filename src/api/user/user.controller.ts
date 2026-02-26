import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Query, Request, Response } from "@nestjs/common";
import { UserService } from "./user.service";
import { Public, Roles } from "../auth/auth.decorator";
import { ADMIN_ROLE, CLIENT_ROLE } from "../auth/constants";
import { ProfileInfoDto } from "./dto/profile-Info.dto";
import { GetClientsDto } from "./dto/get-clients.dto";
import { NotificationSettingDto } from "./dto/notification-setting.dto";
import { GetListDto } from "./dto/get-list.dto";
import { GetListDownloadDto } from "./dto/get-list-download.dto";
import { AddProfileInfoDto } from "./dto/add-profile-Info.dto";
import { LinkedinCallbackDto } from "./dto/linkedin-callback.dto";

@Controller({
  path: "api/user",
})
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get("")
  getProfile(@Request() req) {
    return this.userService.getProfile(req.user.id);
  }

  @Get("dashboard_summary")
  @Roles(CLIENT_ROLE)
  getDashboardSummary(@Request() req) {
    return this.userService.getDashboardSummary(req.user.id);
  }

  @Get("/clients")
  @Roles(ADMIN_ROLE)
  getClients(@Request() req, @Query() params: GetClientsDto) {
    return this.userService.getClients(req.user.warehouseId, params);
  }

  @Post("/add")
  @Roles(ADMIN_ROLE)
  add(@Body() params: AddProfileInfoDto) {
    return this.userService.addProfile(params);
  }

  @Post("/update")
  @Roles(ADMIN_ROLE, CLIENT_ROLE)
  update(@Request() req, @Body() params: ProfileInfoDto) {
    return this.userService.updateProfile(req.user.id, params);
  }

  @Get("/notifications")
  @Roles(ADMIN_ROLE, CLIENT_ROLE)
  getNotifications(@Request() req) {
    return this.userService.getNotifications(req.user.id);
  }

  @Post("/notification/delete/:id")
  @Roles(ADMIN_ROLE, CLIENT_ROLE)
  deleteNotification(@Request() req, @Param("id") id) {
    return this.userService.deleteNotification(req.user.id, id);
  }

  @Post("/notification/clear_all")
  @Roles(ADMIN_ROLE, CLIENT_ROLE)
  deleteAllNotifications(@Request() req) {
    return this.userService.deleteAllNotifications(req.user.id);
  }

  @Get("/notification/settings")
  @Roles(ADMIN_ROLE, CLIENT_ROLE)
  getNotificationSettings(@Request() req) {
    return this.userService.getNotificationSettings(req.user.id);
  }

  @Post("/notification/settings")
  @Roles(ADMIN_ROLE, CLIENT_ROLE)
  setNotificationSettings(@Request() req, @Body() params: NotificationSettingDto) {
    return this.userService.setNotificationSettings(req.user.id, params);
  }

  @Get("/admin_summary")
  @Roles(ADMIN_ROLE)
  getAdminSummary() {
    return this.userService.getAdminSummary();
  }

  @Get("/list")
  @Roles(ADMIN_ROLE)
  getUserList(@Query() params: GetListDto) {
    return this.userService.getList(params);
  }

  @Post("/:id/delete")
  @Roles(ADMIN_ROLE)
  deleteUser(@Param("id") id) {
    return this.userService.deleteUser(id);
  }

  @Post("/:id/update")
  @Roles(ADMIN_ROLE)
  changeUser(@Param("id") id, @Body() params: ProfileInfoDto) {
    return this.userService.updateProfile(id, params);
  }

  @Get("/list/download")
  @Roles(ADMIN_ROLE)
  getUserListDownloadFile(@Query() params: GetListDownloadDto, @Response() res) {
    return this.userService.getListDownloadFile(params, res);
  }

  @Get("/social_settings")
  @Roles(CLIENT_ROLE)
  getSocialSettings(@Request() req) {
    return this.userService.getSocialSettings(req.user.id);
  }

  @HttpCode(HttpStatus.OK)
  @Public()
  @Get("linkedin/callback")
  linkedinCallback(@Query() params: LinkedinCallbackDto) {
    return this.userService.linkedinCallback(params);
  }
}
