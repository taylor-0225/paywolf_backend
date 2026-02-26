import { IsNotEmpty, IsString } from "class-validator";
import { CampaignStatusEnum } from "../../../utils/types";

export class UpdateStatusDto {
  @IsString()
  @IsNotEmpty()
  status: CampaignStatusEnum;
}
