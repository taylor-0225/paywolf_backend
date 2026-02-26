import { IsNotEmpty, IsString } from "class-validator";

export class LinkedinCallbackDto {
  @IsString()
  @IsNotEmpty()
  state: string;

  @IsString()
  @IsNotEmpty()
  code: string;
}
