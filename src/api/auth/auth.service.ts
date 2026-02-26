import { HttpException, HttpStatus, Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import { UserService } from "../user/user.service";
import { JwtService } from "@nestjs/jwt";
import { generatePasswordHash, isValidPassword, verifyCaptcha } from "../../utils/common";
import { sendResetEmail, sendTooManyReqEmail } from "../../utils/sendgrid";
import { CACHE_MANAGER } from "@nestjs/cache-manager";
import { Cache } from "cache-manager";
import { RegisterDto } from "./dto/register.dto";
import { UserEntity } from "../../orm/entities/user.entity";
import { CLIENT_ROLE } from "./constants";
import { DEFAULT_CREDITS } from "../../config";
import { google } from "googleapis";
import axios from "axios";
import { CustomerType } from "../../utils/types";

const MAX_LOGIN_ATTEMPT = 4;

@Injectable()
export class AuthService {
  constructor(
    private usersService: UserService,
    private jwtService: JwtService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  async signIn(email: string, pass: string, captcha: string, hasCaptcha: boolean): Promise<any> {
    if (hasCaptcha && !captcha) {
      throw new HttpException("reCAPTCHA required!", HttpStatus.BAD_REQUEST);
    }

    if (hasCaptcha && !(await verifyCaptcha(captcha))) {
      throw new HttpException("reCAPTCHA validation failed!", HttpStatus.BAD_REQUEST);
    }

    const user = await this.usersService.findOneByEmail(email);
    const cache_key = `login_${email}`;
    let login_attempt = 0;
    const value: number = await this.cacheManager.get(cache_key);
    if (value) {
      login_attempt = value;
      if (login_attempt >= MAX_LOGIN_ATTEMPT) {
        // send email
        await sendTooManyReqEmail(email);
        throw new HttpException("Too many request. You should reset password!", HttpStatus.BAD_REQUEST);
      }
    }

    if (!user || !isValidPassword(pass, user.password)) {
      login_attempt++;
      // TTL: 5min
      await this.cacheManager.set(cache_key, login_attempt, 300 * 1000);
      throw new UnauthorizedException();
    }

    if (!user.isActive) {
      throw new HttpException("Your account was suspended! Please contact with team.", HttpStatus.BAD_REQUEST);
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...details } = user;

    // JWT token
    const newAccessToken = await this.jwtService.signAsync({
      id: user.id,
      phone: user.phone,
      email: user.email,
      role: user.role,
    });

    await this.usersService.updateUser(user.id, { accessToken: newAccessToken });
    return { ...details, accessToken: newAccessToken };
  }

  async signInWithGoogle(accessToken: string) {
    const oauth2Client = new google.auth.OAuth2();
    oauth2Client.setCredentials({ access_token: accessToken });
    const oauth2 = google.oauth2({
      auth: oauth2Client,
      version: "v2",
    });
    const userInfo = await oauth2.userinfo.get();

    //  data: {
    //   id: '104714174769293759547',
    //   email: 'sample@gmail.com',
    //   verified_email: true,
    //   name: 'Dam K',
    //   given_name: 'Dam',
    //   family_name: 'K',
    //   picture: 'https://lh3.googleusercontent.com/a/AAcHTtde8DsXjZpqezDmNTGXgVC11c8c7NhHT7p5eWGpnoID=s96-c',
    //   locale: 'en'
    // }

    const { email, picture, given_name, family_name } = userInfo.data;

    let user = await this.usersService.findOneByEmail(email);
    if (!user) {
      const newUser = new UserEntity();
      newUser.phone = "+1";
      newUser.email = email;
      newUser.firstName = given_name;
      newUser.lastName = family_name;
      newUser.password = "";
      newUser.role = CLIENT_ROLE;
      newUser.imageUrl = picture ?? "";
      newUser.isVerified = true;
      newUser.credits = DEFAULT_CREDITS;
      newUser.customerType = CustomerType.Individual;
      newUser.isActive = true;

      user = await this.usersService.createUser(newUser);
    }

    // JWT token
    const newAccessToken = await this.jwtService.signAsync({
      id: user.id,
      phone: user.phone,
      email: user.email,
      role: user.role,
    });
    user.accessToken = newAccessToken;
    await this.usersService.updateUser(user.id, { accessToken: newAccessToken });

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: pwd, ...details } = user;

    return { ...details, accessToken: newAccessToken };
  }

  async signInWithFacebook(accessToken: string) {
    let authData;
    try {
      const res = await axios.get(
        `https://graph.facebook.com/me?fields=id,name,email,picture&access_token=${accessToken}`,
      );
      authData = res.data;
    } catch (e) {
      throw new HttpException("Invalid access Token", HttpStatus.BAD_REQUEST);
    }

    const { email, name } = authData;

    let user = await this.usersService.findOneByEmail(email);
    if (!user) {
      const newUser = new UserEntity();
      const names = name.split(" ");
      newUser.phone = "+1";
      newUser.email = email;
      newUser.firstName = names[0];
      newUser.lastName = names[1] ?? "";
      newUser.password = "";
      newUser.role = CLIENT_ROLE;
      newUser.credits = DEFAULT_CREDITS;
      newUser.customerType = CustomerType.Individual;
      newUser.isVerified = true;
      newUser.isActive = true;

      user = await this.usersService.createUser(newUser);
    }

    // JWT token
    const newAccessToken = await this.jwtService.signAsync({
      id: user.id,
      phone: user.phone,
      email: user.email,
      role: user.role,
    });
    user.accessToken = newAccessToken;
    await this.usersService.updateUser(user.id, { accessToken: newAccessToken });

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: pwd, ...details } = user;

    return { ...details, accessToken: newAccessToken };
  }

  async register(data: RegisterDto): Promise<any> {
    let user = await this.usersService.findOneByEmail(data.email);
    if (user) {
      throw new HttpException("Duplicated email!", HttpStatus.BAD_REQUEST);
    }

    if (!data.password) {
      throw new HttpException("Password required!", HttpStatus.BAD_REQUEST);
    }

    // generate password
    const password = generatePasswordHash(data.password);

    const newUser = new UserEntity();
    newUser.firstName = data.firstName;
    newUser.lastName = data.lastName;
    newUser.email = data.email;
    newUser.password = password;
    newUser.role = CLIENT_ROLE;
    newUser.credits = DEFAULT_CREDITS;
    newUser.isActive = true;
    newUser.customerType = data.customerType;
    if (data.customerType == CustomerType.Company) {
      newUser.company = data.companyName;
      newUser.registrationNumber = data.companyRegistrationNumber;
      newUser.companyAddress = data.companyAddress;
      newUser.companySite = data.website;
    } else {
      newUser.vatId = data.vatId;
      newUser.phone = data.phone;
    }

    user = await this.usersService.createUser(newUser);

    // JWT token
    const newAccessToken = await this.jwtService.signAsync({
      id: user.id,
      phone: user.phone,
      email: user.email,
      role: user.role,
    });
    user.accessToken = newAccessToken;
    await this.usersService.updateUser(user.id, { accessToken: newAccessToken });

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password: pwd, ...details } = user;

    return { ...details, accessToken: newAccessToken };
  }

  async getMe(userId: number) {
    const user = await this.usersService.getProfile(userId);

    // JWT token
    const newAccessToken = await this.jwtService.signAsync({
      id: user.id,
      phone: user.phone,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
    });

    await this.usersService.updateUser(user.id, { accessToken: newAccessToken });

    return {
      ...user,
      accessToken: newAccessToken,
    };
  }

  async resetPwd(email: string) {
    const user = await this.usersService.findOneByEmail(email);
    if (!user) {
      throw new HttpException("User not exists!", HttpStatus.BAD_REQUEST);
    }
    // JWT token
    const resetToken = await this.jwtService.signAsync({
      id: user.id,
      email: user.email,
    });

    const success = await sendResetEmail(email, resetToken);

    return { success };
  }

  async confirmResetPassword(token: string, password: string) {
    try {
      const { id } = await this.jwtService.verifyAsync(token);
      await this.usersService.updateUser(id, { password: generatePasswordHash(password) });
    } catch (e) {
      throw new HttpException("Token is invalid!", HttpStatus.BAD_REQUEST);
    }
    return { success: true };
  }

  async changePassword(userId: number, oldPassword: string, newPassword: string) {
    const user = await this.usersService.findOneById(userId);
    if (!user) {
      throw new UnauthorizedException();
    }
    if (!isValidPassword(oldPassword, user.password)) {
      throw new HttpException("Wrong password", HttpStatus.BAD_REQUEST);
    }

    await this.usersService.updateUser(userId, { password: generatePasswordHash(newPassword) });
    return { success: true };
  }
}
