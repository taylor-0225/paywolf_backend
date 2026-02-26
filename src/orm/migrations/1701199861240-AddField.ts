import {MigrationInterface, QueryRunner} from "typeorm";

export class AddField1701199861240 implements MigrationInterface {
    name = 'AddField1701199861240'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" ADD "company_registration_number" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "company_registration_number"`);
    }

}
