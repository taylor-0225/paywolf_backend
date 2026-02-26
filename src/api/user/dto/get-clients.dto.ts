import { IsNotEmpty, IsNumber } from "class-validator";

export class GetClientsDto {
  @IsNumber()
  @IsNotEmpty()
  page: number;
}
