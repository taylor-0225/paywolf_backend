import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class PlanDto {
  @IsNumber()
  @IsNotEmpty()
  dailyCampaign: number;

  @IsNumber()
  @IsNotEmpty()
  dailySearch: number;

  @IsNumber()
  @IsOptional()
  price: number;

  @IsNumber()
  @IsOptional()
  dailyCredits: number;

  @IsString()
  @IsNotEmpty()
  description: string;
}
