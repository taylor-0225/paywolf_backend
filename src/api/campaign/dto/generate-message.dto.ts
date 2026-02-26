import { IsNotEmpty, IsOptional, IsString } from "class-validator";
import { CampaignStrategy } from "../../../utils/types";

export class GenerateMessageDto {
  @IsString()
  @IsOptional()
  message: string;

  @IsString()
  @IsNotEmpty()
  strategy: CampaignStrategy;
}
