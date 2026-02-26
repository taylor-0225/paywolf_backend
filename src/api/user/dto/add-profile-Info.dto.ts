import { IsEmail, IsNotEmpty, IsNumber, IsOptional, IsPhoneNumber, IsString } from "class-validator";
import { CustomerType, PlanType } from "../../../utils/types";

export class AddProfileInfoDto {
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @IsNotEmpty()
  lastName: string;

  @IsPhoneNumber()
  @IsOptional()
  phone: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  address1: string;

  @IsString()
  @IsOptional()
  address2: string;

  @IsOptional()
  @IsString()
  companyRegistrationNumber: string;

  @IsNotEmpty()
  @IsString()
  password: string;

  @IsOptional()
  @IsString()
  companyName: string;

  @IsOptional()
  @IsString()
  companyAddress: string;

  @IsOptional()
  @IsString()
  companyWebsite: string;

  @IsNumber()
  @IsNotEmpty()
  plan: PlanType;

  @IsString()
  @IsNotEmpty()
  role: string;

  @IsString()
  @IsNotEmpty()
  customerType: CustomerType;

  @IsNumber()
  @IsNotEmpty()
  credits: number;
}
