import { IsNotEmpty, IsNumber } from "class-validator";

export class GetPriceIdDto {
  @IsNumber()
  @IsNotEmpty()
  euroAmount: number;
}
