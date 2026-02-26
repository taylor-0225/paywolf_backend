import { IsNotEmpty, IsNumber } from "class-validator";

export class UpdateDoneDto {
  @IsNumber()
  @IsNotEmpty()
  done: number;
}
