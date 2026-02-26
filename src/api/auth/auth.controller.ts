import { Body, Controller, Get, HttpCode, HttpStatus, Post, Request } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { Public, Roles } from "./auth.decorator";
import { SignInDto } from "./dto/login.dto";
import { ADMIN_ROLE, CLIENT_ROLE } from "./constants";
import { ResetPwdDto } from "./dto/reset-pwd.dto";
import { ConfirmResetDto } from "./dto/confirm-reset.dto";
import { ChangePasswordDto } from "./dto/change-password.dto";
import { RegisterDto } from "./dto/register.dto";
import { LoginWithGoogleDto } from "./dto/login-with-google.dto";
import { LoginWithFacebookDto } from "./dto/login-with-facebook.dto";

@Controller("api/auth")
export class AuthController {
  constructor(private authService: AuthService) {}

  @HttpCode(HttpStatus.OK)
  @Public()
  @Post("login")
  signIn(@Body() signInDto: SignInDto) {
    return this.authService.signIn(signInDto.email, signInDto.password, signInDto.captcha, true);
  }

  @HttpCode(HttpStatus.OK)
  @Public()
  @Post("login_with_extension")
  signInWithExtension(@Body() signInDto: SignInDto) {
    console.log(signInDto);
    return this.authService.signIn(signInDto.email, signInDto.password, "", false);
  }

  @HttpCode(HttpStatus.OK)
  @Public()
  @Post("login_with_google")
  signInWithGoogle(@Body() signInDto: LoginWithGoogleDto) {
    return this.authService.signInWithGoogle(signInDto.accessToken);
  }

  @HttpCode(HttpStatus.OK)
  @Public()
  @Post("login_with_facebook")
  signInWithFacebook(@Body() signInDto: LoginWithFacebookDto) {
    return this.authService.signInWithFacebook(signInDto.accessToken);
  }

  @HttpCode(HttpStatus.OK)
  @Public()
  @Post("register")
  register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @HttpCode(HttpStatus.OK)
  @Post("reset")
  @Public()
  resetPwd(@Body() params: ResetPwdDto) {
    return this.authService.resetPwd(params.email);
  }

  @HttpCode(HttpStatus.OK)
  @Post("confirm_reset")
  @Public()
  confirmResetPassword(@Body() params: ConfirmResetDto) {
    return this.authService.confirmResetPassword(params.token, params.password);
  }

  @HttpCode(HttpStatus.OK)
  @Post("change_password")
  @Roles(ADMIN_ROLE, CLIENT_ROLE)
  changePassword(@Request() req, @Body() params: ChangePasswordDto) {
    return this.authService.changePassword(req.user.id, params.oldPassword, params.password);
  }

  @HttpCode(HttpStatus.OK)
  @Get("me")
  getMe(@Request() req) {
    return this.authService.getMe(req.user.id);
  }
}
