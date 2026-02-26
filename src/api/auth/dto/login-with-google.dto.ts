import { IsNotEmpty, IsString } from "class-validator";

export class LoginWithGoogleDto {
  @IsNotEmpty()
  @IsString()
  accessToken: string;
}
