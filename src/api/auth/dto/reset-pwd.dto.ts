import { IsEmail, IsNotEmpty } from "class-validator";

export class ResetPwdDto {
  @IsNotEmpty()
  @IsEmail()
  email: string;
}
