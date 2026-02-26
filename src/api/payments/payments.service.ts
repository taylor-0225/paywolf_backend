import { HttpException, HttpStatus, Injectable, Logger } from "@nestjs/common";
import { DbService } from "../common/db.service";
import Paddle from "../../utils/paddle";
import { PAYWOLF_PRODUCT_ID } from "../../config";
import { CreatePaddlePayment } from "./dto/create-paddle-payment.dto";
import { InjectRepository } from "@nestjs/typeorm";
import { UserEntity } from "../../orm/entities/user.entity";
import { Repository } from "typeorm";
import { CustomerType, InvoiceState, PaymentMethod, PlanType } from "../../utils/types";
import { PlanDto } from "./dto/plan.dto";
import { BillingAddressDto } from "./dto/billing-address.dto";
import { BillingAddressEntity } from "../../orm/entities/billing-address.entity";
import { SaleSummaryEntity } from "../../orm/entities/sale-summary.entity";
import { BillingDto } from "./dto/billing.dto";

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger();

  constructor(
    @InjectRepository(UserEntity)
    private userRepo: Repository<UserEntity>,
    @InjectRepository(BillingAddressEntity)
    private billingAddressRepo: Repository<BillingAddressEntity>,
    @InjectRepository(SaleSummaryEntity)
    private saleSummaryRepo: Repository<SaleSummaryEntity>,
    private readonly dbService: DbService,
  ) {}

  async getPaddlePriceId(euroAmount: number) {
    const result = await Paddle.getPrices();
    if (result.success) {
      const amount_with_decimals = euroAmount * 100;
      const price = result.data.data.find(
        (p: any) => Number(p.unit_price.amount) === amount_with_decimals && p.unit_price.currency_code === "EUR",
      );

      if (price) {
        // existing
        // console.log("existing", price);
        return { success: true, priceId: price.id };
      } else {
        // create price
        const payload = {
          description: `Credits - ${euroAmount} EURO`,
          product_id: PAYWOLF_PRODUCT_ID,
          unit_price: {
            amount: `${amount_with_decimals}`,
            currency_code: "EUR",
          },
          type: "standard",
          quantity: { minimum: 1, maximum: 999999 },
          tax_mode: "account_setting",
        };
        const ret = await Paddle.createPrice(payload);

        // create success
        if (ret.success) {
          // console.log(ret.data.data);
          return { success: true, priceId: ret.data.data.id };
        }
      }
    }

    return { success: false, priceId: null };
  }

  async createPaddlePayment(params: CreatePaddlePayment) {
    const user = await this.userRepo.findOne({ email: params.email });
    if (!user) {
      throw new HttpException(
        "You used the incorrect email in payment! Please contact with team",
        HttpStatus.BAD_REQUEST,
      );
    }

    user.credits += Number((params.total * 10) / 6);
    user.plan = PlanType.Ultimate;

    await this.userRepo.save(user);

    return { success: true };
  }

  async getPlans() {
    const config = await this.dbService.getConfigCache("plans");
    if (!config) {
      // default plans
      return [
        {
          planType: "free",
          dailySearch: 1,
          dailyCredits: 5,
          dailyCampaign: 1,
          description: "",
        },
        {
          planType: "ultimate",
          dailySearch: -1,
          dailyCampaign: -1,
          price: 0.6,
          description: "",
          wireLink: "",
          cryptoLink: "",
        },
      ];
    }
    return JSON.parse(config.value);
  }

  async setPlan(planType: string, params: PlanDto) {
    const plans = await this.getPlans();
    const plan = plans.find((p) => p.planType == planType);
    if (!plan) {
      throw new HttpException("Invalid plan", HttpStatus.BAD_REQUEST);
    }

    const newPlans = plans.map((p) => (p.planType == planType ? { ...p, ...params } : p));
    return this.dbService.upsertConfigCache({ name: "plans", value: JSON.stringify(newPlans) });
  }

  async getBillingAddresses(userId: number) {
    return this.billingAddressRepo.createQueryBuilder().where("user_id = :userId", { userId }).getMany();
  }

  async addBillingAddress(userId: number, params: BillingAddressDto) {
    const user = await this.userRepo.findOne(userId);
    if (!user) {
      throw new HttpException("User does not exist", HttpStatus.BAD_REQUEST);
    }

    const billingAddress = new BillingAddressEntity();
    billingAddress.userId = userId;
    billingAddress.isActive = params.isActive;
    if (params.isActive) {
      await this.billingAddressRepo.update({ userId }, { isActive: false });
    }

    if (user.customerType == CustomerType.Individual) {
      billingAddress.firstName = params.firstName;
      billingAddress.lastName = params.lastName;
      billingAddress.country = params.country;
      billingAddress.vatId = params.vatId;
      billingAddress.phone = params.phone;
      billingAddress.address = params.address;
    } else {
      billingAddress.country = params.country;
      billingAddress.companyName = params.companyName;
      billingAddress.companyAddress = params.companyAddress;
      billingAddress.companyWebsite = params.companyWebsite;
      billingAddress.registrationNumber = params.companyRegistrationNumber;
      billingAddress.contactPersonName = params.contactPersonName;
    }

    await this.billingAddressRepo.save(billingAddress);
    return { success: true };
  }

  async updateBillingAddress(userId: number, params: BillingAddressDto) {
    if (!params.id) {
      throw new HttpException("Invalid params", HttpStatus.BAD_REQUEST);
    }
    const billingAddress = await this.billingAddressRepo.findOne(params.id);
    if (!billingAddress) {
      throw new HttpException("Billing address does not exist", HttpStatus.BAD_REQUEST);
    }

    const user = await this.userRepo.findOne(userId);
    if (!user) {
      throw new HttpException("User does not exist", HttpStatus.BAD_REQUEST);
    }

    billingAddress.isActive = params.isActive;
    if (params.isActive) {
      await this.billingAddressRepo.update({ userId }, { isActive: false });
    }

    if (user.customerType == CustomerType.Individual) {
      billingAddress.firstName = params.firstName;
      billingAddress.lastName = params.lastName;
      billingAddress.country = params.country;
      billingAddress.vatId = params.vatId;
      billingAddress.phone = params.phone;
      billingAddress.address = params.address;
    } else {
      billingAddress.country = params.country;
      billingAddress.companyName = params.companyName;
      billingAddress.companyAddress = params.companyAddress;
      billingAddress.companyWebsite = params.companyWebsite;
      billingAddress.registrationNumber = params.companyRegistrationNumber;
      billingAddress.contactPersonName = params.contactPersonName;
    }

    await this.billingAddressRepo.save(billingAddress);
    return { success: true };
  }

  async getBilling(billingId: string) {
    return this.saleSummaryRepo.findOne(billingId);
  }

  async addBilling(params: BillingDto, uploadFileName: string) {
    const billing = new SaleSummaryEntity();
    billing.userId = params.userId;
    billing.billingDate = params.billingDate;
    billing.creditsAmount = params.creditsAmount;
    billing.invoiceId = params.invoiceNumber;
    billing.amount = params.amount;
    billing.paymentMethod = params.paymentMethod;
    billing.status = params.invoiceState;
    billing.uploadFileName = uploadFileName;

    await this.saleSummaryRepo.save(billing);
    return { success: true };
  }

  async updateBilling(params: BillingDto, uploadFileName: string | undefined) {
    if (!params.id) {
      throw new HttpException("Invalid params", HttpStatus.BAD_REQUEST);
    }
    const billing = await this.saleSummaryRepo.findOne(params.id);
    if (!billing) {
      throw new HttpException("Billing address does not exist", HttpStatus.BAD_REQUEST);
    }

    billing.billingDate = params.billingDate;
    billing.creditsAmount = params.creditsAmount;
    billing.invoiceId = params.invoiceNumber;
    billing.amount = params.amount;
    billing.paymentMethod = params.paymentMethod;
    billing.status = params.invoiceState;
    if (uploadFileName) {
      billing.uploadFileName = uploadFileName;
    }

    await this.saleSummaryRepo.save(billing);
    return { success: true };
  }

  /**
   * Puddle WebHook
   *
   * @param event
   */
  async paddleWebhook(event: any) {
    // Handle the event
    switch (event.event_type) {
      case "transaction.completed": {
        const transaction = event.data;
        await this._completedTransaction(transaction);
        break;
      }
      default: {
        this.logger.warn(`unknown handler ${event.event_type} : ` + JSON.stringify(event));
      }
    }

    return { received: true };
  }

  /**
   * paddle webhook
   * transaction.completed
   * @param transaction
   */
  async _completedTransaction(transaction: any) {
    // "id": "txn_01hax0kvxa02ytw8zgxn7eg8yw",
    //     "items": [
    //       {
    //         "price": {
    //           "id": "pri_01hajb6ewar4rhwrq4qcfxkvgn",
    //           "status": "active",
    //           "quantity": {
    //             "maximum": 100,
    //             "minimum": 1
    //           },
    //           "tax_mode": "account_setting",
    //           "product_id": "pro_01hajb5v3dznx50617twnvh2q4",
    //           "unit_price": {
    //             "amount": "7900",
    //             "currency_code": "USD"
    //           },
    //           "description": "Agency",
    //           "trial_period": null,
    //           "billing_cycle": {
    //             "interval": "day",
    //             "frequency": 1
    //           },
    //           "unit_price_overrides": []
    //         },
    //         "price_id": "pri_01hajb6ewar4rhwrq4qcfxkvgn",
    //         "quantity": 1,
    //         "proration": {
    //           "rate": "1",
    //           "billing_period": {
    //             "ends_at": "2023-09-22T23:18:47.309Z",
    //             "starts_at": "2023-09-21T23:18:47.805Z"
    //           }
    //         }
    //       }
    //     ],
    //     "origin": "subscription_update",
    //     "status": "completed",
    //     "details": {
    //       "totals": {
    //         "fee": null,
    //         "tax": "0",
    //         "total": "7900",
    //         "credit": "1883",
    //         "balance": "0",
    //         "discount": "0",
    //         "earnings": null,
    //         "subtotal": "7900",
    //         "grand_total": "6017",
    //         "currency_code": "USD"
    //       },
    //       "line_items": [
    //         {
    //           "id": "txnitm_01hax0kw9we3zn0yxfc3czce3p",
    //           "totals": {
    //             "tax": "0",
    //             "total": "7900",
    //             "discount": "0",
    //             "subtotal": "7900"
    //           },
    //           "product": {
    //             "id": "pro_01hajb5v3dznx50617twnvh2q4",
    //             "name": "Agency",
    //             "status": "active",
    //             "image_url": null,
    //             "description": null,
    //             "tax_category": "standard"
    //           },
    //           "price_id": "pri_01hajb6ewar4rhwrq4qcfxkvgn",
    //           "quantity": 1,
    //           "tax_rate": "0",
    //           "proration": {
    //             "rate": "1",
    //             "billing_period": {
    //               "ends_at": "2023-09-22T23:18:47.309Z",
    //               "starts_at": "2023-09-21T23:18:47.805Z"
    //             }
    //           },
    //           "unit_totals": {
    //             "tax": "0",
    //             "total": "7900",
    //             "discount": "0",
    //             "subtotal": "7900"
    //           }
    //         }
    //       ],
    //       "payout_totals": null,
    //       "tax_rates_used": [
    //         {
    //           "totals": {
    //             "tax": "0",
    //             "total": "7900",
    //             "discount": "0",
    //             "subtotal": "7900"
    //           },
    //           "tax_rate": "0"
    //         }
    //       ]
    //     },
    //     "checkout": {
    //       "url": "https://$checkoutSettingsData.defaultCheckoutUrl?_ptxn=txn_01hax0kvxa02ytw8zgxn7eg8yw"
    //     },
    //     "payments": [
    //       {
    //         "amount": "6017",
    //         "status": "captured",
    //         "created_at": "2023-09-21T23:18:48.565752Z",
    //         "error_code": null,
    //         "captured_at": "2023-09-21T23:18:50.901168Z",
    //         "method_details": {
    //           "card": {
    //             "type": "visa",
    //             "last4": "4242",
    //             "expiry_year": 2024,
    //             "expiry_month": 12
    //           },
    //           "type": "card"
    //         },
    //         "payment_attempt_id": "dfc4f3d3-f382-486e-83ed-f238c30b07be",
    //         "stored_payment_method_id": "d48a46b1-4c10-4cf7-8845-81d3f7be1df3"
    //       }
    //     ],
    //     "billed_at": "2023-09-21T23:18:47.978318Z",
    //     "address_id": "add_01hajb9xty7fx0njrgrfkk0zy1",
    //     "created_at": "2023-09-21T23:18:48.39426Z",
    //     "invoice_id": "inv_01hax0m087py91snkgk0dkbwfx",
    //     "updated_at": "2023-09-21T23:18:58.423921009Z",
    //     "business_id": null,
    //     "custom_data": null,
    //     "customer_id": "ctm_01hagz9y4yadvrkrv946bb253q",
    //     "discount_id": null,
    //     "currency_code": "USD",
    //     "billing_period": {
    //       "ends_at": "2023-09-22T23:18:47.309Z",
    //       "starts_at": "2023-09-21T23:18:47.309Z"
    //     },
    //     "invoice_number": "4279-10016",
    //     "billing_details": null,
    //     "collection_mode": "automatic",
    //     "subscription_id": "sub_01han4g99qew5p0x7r2t8zsmv7"

    if (transaction.payments.length > 0) {
      // const checkout_url = transaction.checkout.url;
      const customer_id = transaction.customer_id;
      const result = await Paddle.getCustomer(customer_id);
      if (!result || !result.success) {
        this.logger.warn("Unknown customer: " + JSON.stringify(transaction));
        return;
      }

      const email = result.data.data.email;
      const user = await this.userRepo.findOne({ email });
      if (!user) {
        this.logger.warn("Unknown customer with email: " + email);
        return;
      }

      const saleSummary = new SaleSummaryEntity();
      saleSummary.billingDate = new Date().toDateString();
      saleSummary.userId = user.id;
      saleSummary.amount = transaction.payments[0].amount / 100;
      saleSummary.invoiceId = transaction.invoice_id;
      saleSummary.transactionId = transaction.id;
      saleSummary.paymentMethod = PaymentMethod.Card;
      saleSummary.status = InvoiceState.Paid;

      await this.saleSummaryRepo.save(saleSummary);
    }
  }
}
