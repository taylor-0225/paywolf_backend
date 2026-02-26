import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";
import { InvoiceState, PaymentMethod } from "../../../utils/types";

export class BillingDto {
  @IsNumber()
  @IsOptional()
  id: number;

  @IsNumber()
  @IsNotEmpty()
  userId: number;

  @IsString()
  @IsNotEmpty()
  billingDate: string;

  @IsNumber()
  @IsNotEmpty()
  creditsAmount: number;

  @IsString()
  @IsNotEmpty()
  invoiceNumber: string;

  @IsNumber()
  @IsNotEmpty()
  amount: number;

  @IsString()
  @IsNotEmpty()
  paymentMethod: PaymentMethod;

  @IsString()
  @IsNotEmpty()
  invoiceState: InvoiceState;
}
