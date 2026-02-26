import {MigrationInterface, QueryRunner} from "typeorm";

export class UpdateUser1709140241687 implements MigrationInterface {
    name = 'UpdateUser1709140241687'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" ADD "search" integer NOT NULL DEFAULT '1'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "search"`);
    }

}
