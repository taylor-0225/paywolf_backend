import { IsEmail, IsNotEmpty, IsNumber, IsString } from "class-validator";

export class CreatePaddlePayment {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  customerId: number;

  @IsString()
  @IsNotEmpty()
  addressId: number;

  @IsString()
  @IsNotEmpty()
  priceId: number;

  @IsNumber()
  @IsNotEmpty()
  total: number;
}
