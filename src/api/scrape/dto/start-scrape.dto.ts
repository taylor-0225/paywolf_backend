import { IsArray, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";
import { ScrapePlatformEnum, ScrapeTypeEnum, SearchTypeEnum } from "../../../utils/types";

export class StartScrapeDto {
  @IsNumber()
  @IsNotEmpty()
  scrapeType: ScrapeTypeEnum;

  @IsString()
  @IsOptional()
  keyword: string;

  @IsString()
  @IsNotEmpty()
  country: string;

  @IsString()
  @IsNotEmpty()
  platform: ScrapePlatformEnum;

  @IsString()
  @IsNotEmpty()
  region: string;

  @IsString()
  @IsNotEmpty()
  regionCode: string;

  @IsString()
  @IsNotEmpty()
  searchType: SearchTypeEnum;

  @IsArray()
  @IsOptional()
  companySize: string[];

  @IsArray()
  @IsOptional()
  industry: string[];
}
