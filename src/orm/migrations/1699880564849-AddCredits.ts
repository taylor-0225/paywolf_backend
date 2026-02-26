import {MigrationInterface, QueryRunner} from "typeorm";

export class AddCredits1699880564849 implements MigrationInterface {
    name = 'AddCredits1699880564849'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" ADD "credits" integer NOT NULL DEFAULT '0'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "credits"`);
    }

}
