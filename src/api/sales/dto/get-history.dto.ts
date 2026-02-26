import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class GetHistoryDto {
  @IsString()
  @IsNotEmpty()
  mode: string;

  @IsNumber()
  @IsNotEmpty()
  page: number;

  @IsNumber()
  @IsOptional()
  limit: number;

  @IsString()
  @IsOptional()
  search: string;
}
