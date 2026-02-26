import {MigrationInterface, QueryRunner} from "typeorm";

export class UpdateFields1711141051124 implements MigrationInterface {
    name = 'UpdateFields1711141051124'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "sale_summary" ADD "upload_file_name" character varying`);
        await queryRunner.query(`ALTER TABLE "sale_summary" ADD CONSTRAINT "UQ_fb0b6eb870720d1eeffdc860bb1" UNIQUE ("invoice_id")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "sale_summary" DROP CONSTRAINT "UQ_fb0b6eb870720d1eeffdc860bb1"`);
        await queryRunner.query(`ALTER TABLE "sale_summary" DROP COLUMN "upload_file_name"`);
    }

}
