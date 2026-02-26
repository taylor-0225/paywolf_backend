import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";
import { ScrapePlatformEnum } from "../../../utils/types";

export class GetListDto {
  @IsNumber()
  @IsNotEmpty()
  page: number;

  @IsNumber()
  @IsNotEmpty()
  limit: number;

  @IsString()
  @IsOptional()
  search: string;

  @IsString()
  @IsOptional()
  platform: ScrapePlatformEnum;
}
