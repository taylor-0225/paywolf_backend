import {MigrationInterface, QueryRunner} from "typeorm";

export class CreateField1700056756660 implements MigrationInterface {
    name = 'CreateField1700056756660'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "campaign" ADD "subject" character varying NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "campaign" DROP COLUMN "subject"`);
    }

}
