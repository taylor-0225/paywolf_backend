import { ConnectionOptions } from "typeorm";
import { DATABASE_CONFIG, LOG_LEVEL_TYPEORM } from "./src/config";

const config: ConnectionOptions = {
  type: "postgres",
  ...DATABASE_CONFIG,
  entities: [`${__dirname}/src/orm/entities/*{.ts,.js}`],
  migrations: [`${__dirname}/src/orm/migrations/*{.ts,.js}`],
  synchronize: false,
  logging: LOG_LEVEL_TYPEORM as
    | boolean
    | "all"
    | Array<"query" | "schema" | "error" | "warn" | "info" | "log" | "migration">,
  migrationsRun: false,
  migrationsTransactionMode: "each",
  cli: {
    migrationsDir: "src/orm/migrations",
    entitiesDir: "src/orm/entities",
  },
};
export default config;
