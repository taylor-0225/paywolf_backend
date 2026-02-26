import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class GetListDownloadDto {
  @IsString()
  @IsNotEmpty()
  orderBy: string;

  @IsString()
  @IsOptional()
  search: string;
}
