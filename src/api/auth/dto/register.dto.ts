import { IsEmail, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { CustomerType } from "../../../utils/types";

export class RegisterDto {
  @IsNotEmpty()
  @IsString()
  firstName: string;

  @IsNotEmpty()
  @IsString()
  lastName: string;

  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsNotEmpty()
  @IsString()
  password: string;

  @IsNotEmpty()
  @IsString()
  customerType: CustomerType;

  @IsNotEmpty()
  @IsOptional()
  companyRegistrationNumber: string;

  @IsOptional()
  @IsString()
  companyName: string;

  @IsOptional()
  @IsString()
  companyAddress: string;

  @IsOptional()
  @IsString()
  website: string;

  @IsOptional()
  @IsString()
  phone: string;

  @IsOptional()
  @IsString()
  vatId: string;
}
