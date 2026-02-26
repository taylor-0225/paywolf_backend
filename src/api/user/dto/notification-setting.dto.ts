import { IsBoolean, IsNotEmpty, IsString } from "class-validator";

export class NotificationSettingDto {
  @IsString()
  @IsNotEmpty()
  key: string;

  @IsBoolean()
  @IsNotEmpty()
  active: boolean;
}
