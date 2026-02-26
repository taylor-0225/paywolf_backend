import { IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class GetListDto {
  @IsNumber()
  @IsNotEmpty()
  page: number;

  @IsString()
  @IsNotEmpty()
  orderBy: string;

  @IsString()
  @IsOptional()
  search: string;
}
