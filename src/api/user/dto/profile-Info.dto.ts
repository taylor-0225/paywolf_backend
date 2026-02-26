import { IsBoolean, IsEmail, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";
import {PlanType} from "../../../utils/types";

export class ProfileInfoDto {
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @IsNotEmpty()
  lastName: string;

  @IsString()
  @IsOptional()
  phone: string;

  @IsEmail()
  @IsOptional()
  email: string;

  @IsString()
  @IsOptional()
  vatId: string;

  @IsString()
  @IsOptional()
  company: string;

  @IsString()
  @IsOptional()
  companySite: string;

  @IsString()
  @IsNotEmpty()
  country: string;

  @IsString()
  @IsNotEmpty()
  language: string;

  @IsBoolean()
  @IsNotEmpty()
  isActive: boolean;

  @IsString()
  @IsOptional()
  password: string;

  @IsNumber()
  @IsNotEmpty()
  plan: PlanType;

  @IsNumber()
  @IsNotEmpty()
  credits: number;

  @IsNotEmpty()
  @IsString()
  companyRegistrationNumber: string;

  @IsNotEmpty()
  @IsString()
  companyAddress: string;
}
