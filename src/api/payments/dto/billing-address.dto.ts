import { IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class BillingAddressDto {
  @IsNumber()
  @IsOptional()
  id: number;

  @IsString()
  @IsOptional()
  firstName: string;

  @IsString()
  @IsOptional()
  lastName: string;

  @IsString()
  @IsNotEmpty()
  country: string;

  @IsString()
  @IsOptional()
  address: string;

  @IsString()
  @IsOptional()
  vatId: string;

  @IsString()
  @IsOptional()
  phone: string;

  @IsString()
  @IsOptional()
  companyName: string;

  @IsString()
  @IsOptional()
  companyAddress: string;

  @IsString()
  @IsOptional()
  companyWebsite: string;

  @IsString()
  @IsOptional()
  companyRegistrationNumber: string;

  @IsString()
  @IsOptional()
  contactPersonName: string;

  @IsBoolean()
  @IsNotEmpty()
  isActive: boolean;
}
