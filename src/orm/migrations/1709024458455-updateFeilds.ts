import {MigrationInterface, QueryRunner} from "typeorm";

export class updateFeilds1709024458455 implements MigrationInterface {
    name = 'updateFeilds1709024458455'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "scrape_linkedin_item" DROP COLUMN "num_employees"`);
        await queryRunner.query(`ALTER TABLE "scrape_linkedin_item" ADD "num_employees" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "scrape_linkedin_item" DROP COLUMN "num_employees"`);
        await queryRunner.query(`ALTER TABLE "scrape_linkedin_item" ADD "num_employees" integer`);
    }

}
