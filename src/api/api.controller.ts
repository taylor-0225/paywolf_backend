import { Controller, Get } from "@nestjs/common";
import { Public } from "./auth/auth.decorator";

@Controller("api")
export class ApiController {
  @Get("status")
  @Public()
  status() {
    return { success: true, version: "1.0.0" };
  }
}
