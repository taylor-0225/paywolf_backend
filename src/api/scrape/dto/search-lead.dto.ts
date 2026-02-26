import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";
import { ScrapePlatformEnum } from "../../../utils/types";

export class SearchLeadDto {
  @IsString()
  @IsOptional()
  keyword: string;

  @IsString()
  @IsOptional()
  companyName: string;

  @IsString()
  @IsNotEmpty()
  country: string;

  @IsString()
  @IsOptional()
  region: string;

  @IsString()
  @IsOptional()
  regionCode: string;

  @IsString()
  @IsNotEmpty()
  platform: ScrapePlatformEnum;

  @IsNumber()
  @IsNotEmpty()
  page: number;

  @IsNumber()
  @IsNotEmpty()
  rowsPerPage: number;
}
