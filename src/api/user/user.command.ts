import { Injectable } from "@nestjs/common";
import { Command } from "nestjs-command";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { UserEntity } from "../../orm/entities/user.entity";

@Injectable()
export class UserCommand {
  // eslint-disable-next-line @typescript-eslint/no-empty-function
  constructor(
    @InjectRepository(UserEntity)
    private userRepo: Repository<UserEntity>,
  ) {}

  @Command({
    command: "supply:credits",
    describe: "supply credits => 5 credits/day, 1 campaign/day",
  })
  async supplyCredits() {
    const users = await this.userRepo
      .createQueryBuilder()
      .where("credits < :limit", { limit: 5 })
      .orWhere("campaigns < :limit", { limit: 1 })
      .getMany();

    console.log(users.length);

    let start = 0;
    while (true) {
      const sliceUsers = users.slice(start, start + 10);

      console.log(sliceUsers.length);

      if (sliceUsers.length) {
        for (const user of sliceUsers) {
          user.credits = 5;
          user.search = 1;
          user.campaigns = 1;
        }

        await this.userRepo.save(sliceUsers);
      }

      if (sliceUsers.length < 10) {
        break;
      }

      start += 10;
    }
  }
}
