import {MigrationInterface, QueryRunner} from "typeorm";

export class UpdateFields1711135115443 implements MigrationInterface {
    name = 'UpdateFields1711135115443'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "sale_summary" DROP COLUMN "price_id"`);
        await queryRunner.query(`ALTER TABLE "sale_summary" DROP COLUMN "product_name"`);
        await queryRunner.query(`ALTER TABLE "sale_summary" ADD "billing_date" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "sale_summary" ADD "credits_amount" integer NOT NULL`);
        await queryRunner.query(`ALTER TABLE "sale_summary" ADD "payment_method" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "sale_summary" ALTER COLUMN "transaction_id" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "sale_summary" ALTER COLUMN "transaction_id" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "sale_summary" DROP COLUMN "payment_method"`);
        await queryRunner.query(`ALTER TABLE "sale_summary" DROP COLUMN "credits_amount"`);
        await queryRunner.query(`ALTER TABLE "sale_summary" DROP COLUMN "billing_date"`);
        await queryRunner.query(`ALTER TABLE "sale_summary" ADD "product_name" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "sale_summary" ADD "price_id" character varying NOT NULL`);
    }

}
