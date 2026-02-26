import {MigrationInterface, QueryRunner} from "typeorm";

export class UpdateUser1709057795130 implements MigrationInterface {
    name = 'UpdateUser1709057795130'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" ADD "campaigns" integer NOT NULL DEFAULT '1'`);
        await queryRunner.query(`ALTER TABLE "user" ADD "plan" integer NOT NULL DEFAULT '0'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "plan"`);
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "campaigns"`);
    }

}
