import {MigrationInterface, QueryRunner} from "typeorm";

export class UpdateField1701200078543 implements MigrationInterface {
    name = 'UpdateField1701200078543'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "phone" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user" ALTER COLUMN "phone" SET NOT NULL`);
    }

}
