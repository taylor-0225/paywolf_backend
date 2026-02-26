import {MigrationInterface, QueryRunner} from "typeorm";

export class UpdateField1711192666888 implements MigrationInterface {
    name = 'UpdateField1711192666888'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "billing_address" ADD "is_active" boolean NOT NULL DEFAULT false`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "billing_address" DROP COLUMN "is_active"`);
    }

}
