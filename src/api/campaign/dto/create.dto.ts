import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";
import { CampaignStrategy } from "../../../utils/types";

export class CreateDto {
  @IsString()
  @IsOptional()
  id: number;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsNumber()
  @IsNotEmpty()
  leadListId: number;

  @IsString()
  @IsNotEmpty()
  subject: string;

  @IsString()
  @IsNotEmpty()
  message: string;

  @IsString()
  @IsNotEmpty()
  strategy: CampaignStrategy;
}
