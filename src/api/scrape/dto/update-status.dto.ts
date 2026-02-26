import { IsNotEmpty, IsString } from "class-validator";
import { ScrapeStatusEnum } from "../../../utils/types";

export class UpdateStatusDto {
  @IsString()
  @IsNotEmpty()
  status: ScrapeStatusEnum;
}
