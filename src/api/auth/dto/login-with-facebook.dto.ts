import { IsNotEmpty, IsString } from "class-validator";

export class LoginWithFacebookDto {
  @IsNotEmpty()
  @IsString()
  accessToken: string;
}
