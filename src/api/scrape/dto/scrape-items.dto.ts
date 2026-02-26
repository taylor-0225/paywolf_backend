import { IsArray, IsNotEmpty } from "class-validator";

export class ScrapeItemsDto {
  @IsArray()
  @IsNotEmpty()
  profiles: any[];
}
