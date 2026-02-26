import {
  Body,
  Controller,
  Get,
  Param,
  ParseFilePipe,
  Post,
  Put,
  Request,
  UploadedFile,
  UseInterceptors
} from "@nestjs/common";
import { PaymentsService } from "./payments.service";
import { Public, Roles } from "../auth/auth.decorator";
import { ADMIN_ROLE, CLIENT_ROLE } from "../auth/constants";
import { GetPriceIdDto } from "./dto/get-price-id.dto";
import { CreatePaddlePayment } from "./dto/create-paddle-payment.dto";
import { PlanDto } from "./dto/plan.dto";
import { BillingAddressDto } from "./dto/billing-address.dto";
import { BillingDto } from "./dto/billing.dto";
import { FileInterceptor } from "@nestjs/platform-express";
import { diskStorage } from "multer";

@Controller({
  path: "api/payments",
})
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Roles(CLIENT_ROLE)
  @Post("/get_paddle_price_id")
  getPaddlePriceId(@Body() params: GetPriceIdDto) {
    return this.paymentsService.getPaddlePriceId(params.euroAmount);
  }

  @Roles(CLIENT_ROLE)
  @Post("/create_paddle_payment")
  createPaddlePayment(@Body() params: CreatePaddlePayment) {
    return this.paymentsService.createPaddlePayment(params);
  }

  @Public()
  @Get("/plans")
  getPlans() {
    return this.paymentsService.getPlans();
  }

  @Roles(ADMIN_ROLE)
  @Post("/plans/:planType")
  setPlan(@Param("planType") planType: string, @Body() params: PlanDto) {
    return this.paymentsService.setPlan(planType, params);
  }

  @Roles(CLIENT_ROLE)
  @Get("/billingAddresses")
  getBillingAddresses(@Request() req) {
    return this.paymentsService.getBillingAddresses(req.user.id);
  }

  @Roles(CLIENT_ROLE)
  @Post("/billingAddresses")
  addBillingAddress(@Request() req, @Body() params: BillingAddressDto) {
    return this.paymentsService.addBillingAddress(req.user.id, params);
  }

  @Roles(CLIENT_ROLE)
  @Put("/billingAddresses")
  updateBillingAddress(@Request() req, @Body() params: BillingAddressDto) {
    return this.paymentsService.updateBillingAddress(req.user.id, params);
  }

  @Roles(ADMIN_ROLE, CLIENT_ROLE)
  @Get("/billing/:billingId")
  getBilling(@Param("billingId") billingId: string) {
    return this.paymentsService.getBilling(billingId);
  }

  @Roles(ADMIN_ROLE)
  @Post("/billing")
  @UseInterceptors(
    FileInterceptor("file", {
      storage: diskStorage({
        destination: "./uploads",
        filename: (req, file, cb) => {
          // Generating a 32 random chars long string
          const randomName = Array(32)
            .fill(null)
            .map(() => Math.round(Math.random() * 16).toString(16))
            .join("");
          //Calling the callback passing the random name generated with the original extension name
          cb(null, `${randomName}.pdf`);
        },
      }),
    }),
  )
  addBilling(@UploadedFile() file: Express.Multer.File, @Body() params: BillingDto) {
    console.log(file);
    return this.paymentsService.addBilling(params, file.filename);
  }

  @Roles(ADMIN_ROLE)
  @Put("/billing")
  @UseInterceptors(
    FileInterceptor("file", {
      storage: diskStorage({
        destination: "./uploads",
        filename: (req, file, cb) => {
          // Generating a 32 random chars long string
          const randomName = Array(32)
            .fill(null)
            .map(() => Math.round(Math.random() * 16).toString(16))
            .join("");
          //Calling the callback passing the random name generated with the original extension name
          cb(null, `${randomName}.pdf`);
        },
      }),
    }),
  )
  updateBilling(
    @UploadedFile(new ParseFilePipe({ fileIsRequired: false })) file: Express.Multer.File | undefined,
    @Body() params: BillingDto,
  ) {
    return this.paymentsService.updateBilling(params, file?.filename);
  }

  @Post("/paddle_webhook")
  @Public()
  async paddleWebhook(@Request() req) {
    return this.paymentsService.paddleWebhook(req.body);
  }
}
