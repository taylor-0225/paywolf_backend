import {MigrationInterface, QueryRunner} from "typeorm";

export class CreateFields1703078133019 implements MigrationInterface {
    name = 'CreateFields1703078133019'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" ADD "customer_type" character varying NOT NULL DEFAULT 'individual'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "customer_type"`);
    }

}
