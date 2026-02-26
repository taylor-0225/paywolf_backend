import {MigrationInterface, QueryRunner} from "typeorm";

export class AddFields1707059068529 implements MigrationInterface {
    name = 'AddFields1707059068529'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "scrape" ADD "industry" jsonb NOT NULL DEFAULT '[]'`);
        await queryRunner.query(`ALTER TABLE "scrape" ADD "company_size" jsonb NOT NULL DEFAULT '[]'`);
        await queryRunner.query(`ALTER TABLE "campaign" ALTER COLUMN "strategy" SET DEFAULT 'connect_on_linkedin'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "campaign" ALTER COLUMN "strategy" SET DEFAULT 'invite_on_linkedin'`);
        await queryRunner.query(`ALTER TABLE "scrape" DROP COLUMN "company_size"`);
        await queryRunner.query(`ALTER TABLE "scrape" DROP COLUMN "industry"`);
    }

}
