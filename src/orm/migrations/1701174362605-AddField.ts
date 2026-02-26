import {MigrationInterface, QueryRunner} from "typeorm";

export class AddField1701174362605 implements MigrationInterface {
    name = 'AddField1701174362605'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "lead_list" ADD "list_name" character varying NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "lead_list" DROP COLUMN "list_name"`);
    }

}
