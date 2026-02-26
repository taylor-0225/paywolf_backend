import {MigrationInterface, QueryRunner} from "typeorm";

export class addField1701093172134 implements MigrationInterface {
    name = 'addField1701093172134'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" ADD "website" character varying`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "website"`);
    }

}
