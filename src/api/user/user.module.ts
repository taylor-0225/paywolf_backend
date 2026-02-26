import { UserController } from "./user.controller";
import { Module } from "@nestjs/common";
import { UserService } from "./user.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { UserEntity } from "../../orm/entities/user.entity";
import { CommonModule } from "../common/common.module";
import { SalesModule } from "../sales/sales.module";
import { UserCommand } from "./user.command";

@Module({
  imports: [TypeOrmModule.forFeature([UserEntity]), CommonModule, SalesModule],
  controllers: [UserController],
  providers: [UserService, UserCommand],
  exports: [UserService],
})
export class UserModule {}
