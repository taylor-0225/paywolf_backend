import { Module, Logger } from "@nestjs/common";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ApiModule } from "./api/api.module";
import { APP_GUARD } from "@nestjs/core";
import { AuthGuard } from "./api/auth/auth.guard";
import { DATABASE_CONFIG } from "./config";
import { UserService } from "./api/user/user.service";
import { UserEntity } from "./orm/entities/user.entity";
import { CommonModule } from "./api/common/common.module";
import { SalesModule } from "./api/sales/sales.module";
import { CacheModule } from "@nestjs/cache-manager";
import { ScheduleModule } from "@nestjs/schedule";
import { CommandModule } from "nestjs-command";
import { ServeStaticModule } from "@nestjs/serve-static";
import * as path from "path";

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: "postgres",
      ...DATABASE_CONFIG,
      entities: [`${__dirname}/orm/entities/*.entity{.ts,.js}`],
      migrations: [`${__dirname}/orm/migrations/*{.ts,.js}`],
      synchronize: false,
    }),
    TypeOrmModule.forFeature([UserEntity]),
    ApiModule,
    CommonModule,
    SalesModule,
    // Use memory cache ttl: 2000s
    CacheModule.register({
      isGlobal: true,
      ttl: 1000 * 2000,
    }),
    ScheduleModule.forRoot(),
    CommandModule,
    ServeStaticModule.forRoot({
      rootPath: path.join(__dirname, "..", "uploads"),
      serveRoot: "uploads",
    }),
  ],
  controllers: [AppController],
  providers: [
    AppService,
    UserService,
    {
      provide: APP_GUARD,
      useClass: AuthGuard,
    },
    Logger,
  ],
})
export class AppModule {}
