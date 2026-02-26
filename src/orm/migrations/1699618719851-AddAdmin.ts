import { MigrationInterface, QueryRunner } from "typeorm";
import { generatePasswordHash } from "../../utils/common";
import { ADMIN_ROLE } from "../../api/auth/constants";

export class AddAdmin1699618719851 implements MigrationInterface {
    name = "AddAdmin1699618719851";

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(
            `INSERT INTO "public"."user" ("email", "phone", "first_name", "last_name", "password", "role", "is_active", "is_verified")
       VALUES (
               'admin@paywolf.com',
               '+1',
               'Admin',
               'S',
               '${generatePasswordHash("admin1234")}',
               '${ADMIN_ROLE}',
               true,
               true)`,
        );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DELETE FROM "public"."user" WHERE email = 'admin@paywolf.com'`);
    }
}
