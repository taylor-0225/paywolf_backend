import { HttpException, HttpStatus, Injectable, Logger } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { UserEntity } from "../../orm/entities/user.entity";
import { Brackets, LessThan, Repository } from "typeorm";
import { QueryDeepPartialEntity } from "typeorm/query-builder/QueryPartialEntity";
import { DbService } from "../common/db.service";
import { ProfileInfoDto } from "./dto/profile-Info.dto";
import { CLIENT_ROLE, STAFF_ROLE } from "../auth/constants";
import { GetClientsDto } from "./dto/get-clients.dto";
import { Pageable } from "../../utils/pageable";
import { CustomerType, NotificationCategory } from "../../utils/types";
import { NotificationSettingDto } from "./dto/notification-setting.dto";
import { GetListDownloadDto } from "./dto/get-list-download.dto";
import { GetListDto } from "./dto/get-list.dto";
import { generatePasswordHash, getXlsxFile } from "../../utils/common";
import * as moment from "moment";
import { AddProfileInfoDto } from "./dto/add-profile-Info.dto";
import { LinkedinCallbackDto } from "./dto/linkedin-callback.dto";
import Linkedin from "../../utils/linkedin";

@Injectable()
export class UserService {
  private readonly logger = new Logger();

  constructor(
    @InjectRepository(UserEntity)
    private userRepo: Repository<UserEntity>,
    private dbService: DbService,
  ) {}

  async findOneByEmail(email: string) {
    return this.userRepo.findOne({ email });
  }

  async findOneByPhone(phone: string) {
    return this.userRepo.findOne({ phone });
  }

  async findOneById(id: number) {
    return this.userRepo.findOne(id);
  }

  async createUser(user: UserEntity) {
    return this.userRepo.save(user);
  }

  async updateUser(userId: number, userPartial: QueryDeepPartialEntity<UserEntity>) {
    return this.userRepo.update(userId, userPartial);
  }

  async getProfile(userId: number) {
    const profile = await this.userRepo.findOne(userId);

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...details } = profile;
    return { ...details };
  }

  async getDashboardSummary(userId: number) {
    return this.dbService.getDashboardSummary(userId);
  }

  async getClients(warehouseId: number, params: GetClientsDto) {
    const pageable = new Pageable(params.page);

    const [list, count] = await this.userRepo
      .createQueryBuilder("")
      .where("role = :role", { role: CLIENT_ROLE })
      .addOrderBy("created_at", "DESC")
      .skip(pageable.offset)
      .take(pageable.limit)
      .getManyAndCount();

    return {
      items: list,
      totalPages: pageable.getTotalPage(count),
      totalResults: count,
      currentPage: params.page,
    };
  }

  async addProfile(params: AddProfileInfoDto) {
    let user = await this.userRepo.findOne({ email: params.email });
    if (user) {
      throw new HttpException("Email is using by another user", HttpStatus.BAD_REQUEST);
    }

    // generate password
    const password = generatePasswordHash(params.password);

    user = new UserEntity();
    user.firstName = params.firstName;
    user.lastName = params.lastName;
    user.email = params.email;
    user.role = params.role;
    user.plan = params.plan;
    user.password = password;
    user.address = params.address1;
    user.credits = params.credits;
    user.customerType = params.customerType;
    user.isActive = true;

    if (params.customerType == CustomerType.Company) {
      user.companySite = params.companyWebsite;
      user.company = params.companyName;
      user.companyAddress = params.companyAddress;
      user.registrationNumber = params.companyRegistrationNumber;
    } else {
      user.phone = params.phone;
    }
    if (params.address2) {
      user.address = user.address + " " + params.address2;
    }

    return this.userRepo.save(user);
  }

  async updateProfile(userId: number, params: ProfileInfoDto) {
    if (params.email) {
      const otherUsers = await this.userRepo.find({ email: params.email });
      if (otherUsers.length > 1 || (otherUsers.length > 0 && otherUsers[0].id != userId)) {
        throw new HttpException("Email is using by another user", HttpStatus.BAD_REQUEST);
      }
    }

    const user = await this.userRepo.findOne(userId);
    user.firstName = params.firstName;
    user.lastName = params.lastName;
    user.country = params.country;
    user.language = params.language;
    user.isActive = params.isActive;
    user.plan = params.plan;
    if (params.credits) {
      user.credits = params.credits;
    }
    if (params.phone) {
      user.phone = params.phone;
    }
    if (params.email) {
      user.email = params.email;
    }
    if (params.company) {
      user.company = params.company;
    }
    if (params.companySite) {
      user.companySite = params.companySite;
    }
    if (params.companyRegistrationNumber) {
      user.registrationNumber = params.companyRegistrationNumber;
    }
    if (params.companyAddress) {
      user.companyAddress = params.companyAddress;
    }
    if (params.vatId) {
      user.vatId = params.vatId;
    }
    if (params.password) {
      user.password = generatePasswordHash(params.password);
    }

    // To admin
    await this.dbService.createNotification(
      userId,
      NotificationCategory.System,
      `Profile Info Updated`,
      `Your Profile was Updated.`,
    );

    return this.userRepo.save(user);
  }

  async getNotifications(userId: number) {
    return this.dbService.getNotificationByUserId(userId);
  }

  async deleteNotification(userId: number, notificationId: number) {
    const notification = await this.dbService.getNotification(notificationId);
    if (notification.userId != userId) {
      throw new HttpException("Invalid permission", HttpStatus.BAD_REQUEST);
    }

    return this.dbService.removeNotification(notificationId);
  }

  async deleteAllNotifications(userId: number) {
    return this.dbService.removeNotificationByUserId(userId);
  }

  async getNotificationSettings(userId: number) {
    return this.dbService.getNotificationSettings(userId);
  }

  async setNotificationSettings(userId: number, params: NotificationSettingDto) {
    const settings = await this.dbService.getNotificationSettings(userId);
    settings[params.key] = params.active;
    return this.dbService.setNotificationSettings(userId, settings);
  }

  async getAdminSummary() {
    const monthDuration = 6;
    const fromThisYear = moment().subtract(monthDuration, "months");
    const toLastYear = moment().subtract(1, "year");
    const fromLastYear = moment().subtract(monthDuration + 12, "months");

    const totalCustomers = await this.userRepo.count();
    const lastYearCustomers = await this.userRepo.count({ createdAt: LessThan(toLastYear) });

    const lastYearMonthlyCustomers = await this.userRepo
      .createQueryBuilder()
      .select("COUNT(id) as users, TO_CHAR(created_at, 'Mon') as date")
      .where("created_at >= :fromDate", { fromDate: fromLastYear })
      .andWhere("created_at < :toDate", { toDate: toLastYear })
      .groupBy("date")
      .getRawMany();

    const thisYearMonthlyCustomers = await this.userRepo
      .createQueryBuilder()
      .select("COUNT(id) as users, TO_CHAR(created_at, 'Mon') as date")
      .where("created_at >= :fromDate", { fromDate: fromThisYear })
      .groupBy("date")
      .getRawMany();

    return {
      totalCustomers,
      lastYearCustomers,
      lastYearMonthlyCustomers,
      thisYearMonthlyCustomers,
      monthDuration,
    };
  }

  async getList(params: GetListDto) {
    const pageable = new Pageable(params.page);

    const builder = this.userRepo
      .createQueryBuilder("")
      .where("role IN (:...roles)", { roles: [CLIENT_ROLE, STAFF_ROLE] });

    if (params.search) {
      builder.andWhere(
        new Brackets((subQuery) => {
          subQuery.orWhere("LOWER(first_name) like LOWER(:search)", { search: `%${params.search}%` });
          subQuery.orWhere("LOWER(last_name) like LOWER(:search)", { search: `%${params.search}%` });
          subQuery.orWhere("phone like :search", { search: `%${params.search}%` });
          subQuery.orWhere("email like :search", { search: `%${params.search}%` });
        }),
      );
    }

    switch (params.orderBy) {
      case "new":
        builder.addOrderBy("created_at", "DESC");
        break;
      case "name":
        builder.addOrderBy("first_name", "ASC").addOrderBy("last_name", "ASC");
        break;
    }

    const [list, count] = await builder.skip(pageable.offset).take(pageable.limit).getManyAndCount();

    return {
      items: list,
      totalPages: pageable.getTotalPage(count),
      totalResults: count,
      currentPage: params.page,
    };
  }

  async deleteUser(id: number) {
    return this.dbService.deleteUser(id);
  }

  async getListDownloadFile(params: GetListDownloadDto, res) {
    const builder = this.userRepo
      .createQueryBuilder("")
      .select([
        "first_name as firstname",
        "last_name as lastname",
        "phone as phone",
        "email as email",
        "credits as credits",
        "is_active as status",
      ])
      .where("role IN (:...roles)", { roles: [CLIENT_ROLE, STAFF_ROLE] });

    if (params.search) {
      builder.andWhere("first_name like '%:search%'", { search: params.search });
    }

    switch (params.orderBy) {
      case "new":
        builder.addOrderBy("created_at", "DESC");
        break;
      case "name":
        builder.addOrderBy("first_name", "ASC").addOrderBy("last_name", "ASC");
        break;
      case "credits":
        builder.addOrderBy("credits", "DESC");
        break;
    }

    const list = await builder.getRawMany();

    const headers = ["FirstName", "LastName", "Phone", "Email", "Credits", "Status"];
    const body = list.map((item) => {
      const userData = { ...item, status: item.status ? "Active" : "Inactive" };
      return Object.values(userData);
    });

    const buffer = getXlsxFile(headers, body);

    const scrapeXlsxFileName = `customers.xlsx`;
    res.header("Content-disposition", `attachment; filename=${scrapeXlsxFileName}`);
    res.type("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    return res.send(buffer);
  }

  async getSocialSettings(userId: number) {
    let linkedin = false;
    const linkedinConfig = await this.dbService.getLinkedinAuthConfig(userId);
    if (linkedinConfig.active) {
      linkedin = true;
    }

    return {
      linkedin,
    };
  }

  async linkedinCallback(params: LinkedinCallbackDto) {
    const res = await Linkedin.exchangeAccessTokenByCode(params.code);
    if (res.success) {
      console.log(res.data);
      await this.dbService.setLinkedinAuthConfig(params.state, {
        active: true,
        access_token: res.data.access_token,
        refresh_token: res.data.refresh_token,
      });
      return { success: true };
    }

    // TODO
    console.log(res);
    return res;
  }
}
