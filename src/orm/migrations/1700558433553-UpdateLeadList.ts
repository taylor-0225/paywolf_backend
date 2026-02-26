import {MigrationInterface, QueryRunner} from "typeorm";

export class UpdateLeadList1700558433553 implements MigrationInterface {
    name = 'UpdateLeadList1700558433553'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "lead_list_linkedin_item" ("id" BIGSERIAL NOT NULL, "lead_list_id" bigint NOT NULL, "scrape_linkedin_person_item_id" bigint NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_ac290c334ff1f75d83af9c61ef1" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" DROP COLUMN "title"`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" DROP COLUMN "website"`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" DROP COLUMN "email"`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" DROP COLUMN "phone_number"`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" DROP COLUMN "twitter"`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" DROP COLUMN "birthday"`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" DROP COLUMN "linkedin"`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" DROP COLUMN "headline"`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" DROP COLUMN "company"`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" DROP COLUMN "college"`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" DROP COLUMN "location"`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" DROP COLUMN "description"`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" ADD "scrape_item_id" bigint NOT NULL`);
        await queryRunner.query(`ALTER TABLE "campaign" ADD "platform" character varying NOT NULL DEFAULT 'all'`);
        await queryRunner.query(`ALTER TABLE "lead_list" ALTER COLUMN "platform" SET DEFAULT 'all'`);
        await queryRunner.query(`ALTER TABLE "lead_list_linkedin_item" ADD CONSTRAINT "FK_5c47a90f05ff2db520ea5e7da1a" FOREIGN KEY ("lead_list_id") REFERENCES "lead_list"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "lead_list_linkedin_item" ADD CONSTRAINT "FK_4b2485a44ca9a5b080043ec2dd4" FOREIGN KEY ("scrape_linkedin_person_item_id") REFERENCES "scrape_linkedin_person_item"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" ADD CONSTRAINT "FK_6b1938a0d2ea4d91a329e6e5704" FOREIGN KEY ("scrape_item_id") REFERENCES "scrape_item"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "lead_list_item" DROP CONSTRAINT "FK_6b1938a0d2ea4d91a329e6e5704"`);
        await queryRunner.query(`ALTER TABLE "lead_list_linkedin_item" DROP CONSTRAINT "FK_4b2485a44ca9a5b080043ec2dd4"`);
        await queryRunner.query(`ALTER TABLE "lead_list_linkedin_item" DROP CONSTRAINT "FK_5c47a90f05ff2db520ea5e7da1a"`);
        await queryRunner.query(`ALTER TABLE "lead_list" ALTER COLUMN "platform" SET DEFAULT 'linkedin'`);
        await queryRunner.query(`ALTER TABLE "campaign" DROP COLUMN "platform"`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" DROP COLUMN "scrape_item_id"`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" ADD "description" character varying`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" ADD "location" character varying`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" ADD "college" character varying`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" ADD "company" character varying`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" ADD "headline" character varying`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" ADD "linkedin" character varying`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" ADD "birthday" character varying`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" ADD "twitter" character varying`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" ADD "phone_number" character varying`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" ADD "email" character varying`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" ADD "website" character varying`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" ADD "title" character varying NOT NULL`);
        await queryRunner.query(`DROP TABLE "lead_list_linkedin_item"`);
    }

}
