import {MigrationInterface, QueryRunner} from "typeorm";

export class AddScrapeType1709016301960 implements MigrationInterface {
    name = 'AddScrapeType1709016301960'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "scrape" ADD "scrape_type" integer NOT NULL DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "scrape" ALTER COLUMN "keyword" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "scrape" ALTER COLUMN "keyword" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "scrape" DROP COLUMN "scrape_type"`);
    }

}
