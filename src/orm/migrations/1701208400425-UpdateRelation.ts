import {MigrationInterface, QueryRunner} from "typeorm";

export class UpdateRelation1701208400425 implements MigrationInterface {
    name = 'UpdateRelation1701208400425'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "scrape_linkedin_person_item" DROP CONSTRAINT "FK_317e998bc8f1904a7cc9a240d7f"`);
        await queryRunner.query(`ALTER TABLE "lead_list_linkedin_item" DROP CONSTRAINT "FK_5c47a90f05ff2db520ea5e7da1a"`);
        await queryRunner.query(`ALTER TABLE "lead_list_linkedin_item" DROP CONSTRAINT "FK_4b2485a44ca9a5b080043ec2dd4"`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" DROP CONSTRAINT "FK_4b55560120a18cb2fec148fa603"`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" DROP CONSTRAINT "FK_6b1938a0d2ea4d91a329e6e5704"`);
        await queryRunner.query(`ALTER TABLE "scrape_item" DROP CONSTRAINT "FK_2641db98ad667e9ba0c802dbdf2"`);
        await queryRunner.query(`ALTER TABLE "campaign" DROP CONSTRAINT "FK_aa46cccd211f9a5cb7f168d19df"`);
        await queryRunner.query(`ALTER TABLE "user" ADD "company_address" character varying`);
        await queryRunner.query(`ALTER TABLE "scrape_linkedin_person_item" ADD CONSTRAINT "FK_317e998bc8f1904a7cc9a240d7f" FOREIGN KEY ("scrape_id") REFERENCES "scrape"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "lead_list_linkedin_item" ADD CONSTRAINT "FK_5c47a90f05ff2db520ea5e7da1a" FOREIGN KEY ("lead_list_id") REFERENCES "lead_list"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "lead_list_linkedin_item" ADD CONSTRAINT "FK_4b2485a44ca9a5b080043ec2dd4" FOREIGN KEY ("scrape_linkedin_person_item_id") REFERENCES "scrape_linkedin_person_item"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" ADD CONSTRAINT "FK_4b55560120a18cb2fec148fa603" FOREIGN KEY ("lead_list_id") REFERENCES "lead_list"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" ADD CONSTRAINT "FK_6b1938a0d2ea4d91a329e6e5704" FOREIGN KEY ("scrape_item_id") REFERENCES "scrape_item"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "scrape_item" ADD CONSTRAINT "FK_2641db98ad667e9ba0c802dbdf2" FOREIGN KEY ("scrape_id") REFERENCES "scrape"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "campaign" ADD CONSTRAINT "FK_aa46cccd211f9a5cb7f168d19df" FOREIGN KEY ("lead_list_id") REFERENCES "lead_list"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "campaign" DROP CONSTRAINT "FK_aa46cccd211f9a5cb7f168d19df"`);
        await queryRunner.query(`ALTER TABLE "scrape_item" DROP CONSTRAINT "FK_2641db98ad667e9ba0c802dbdf2"`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" DROP CONSTRAINT "FK_6b1938a0d2ea4d91a329e6e5704"`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" DROP CONSTRAINT "FK_4b55560120a18cb2fec148fa603"`);
        await queryRunner.query(`ALTER TABLE "lead_list_linkedin_item" DROP CONSTRAINT "FK_4b2485a44ca9a5b080043ec2dd4"`);
        await queryRunner.query(`ALTER TABLE "lead_list_linkedin_item" DROP CONSTRAINT "FK_5c47a90f05ff2db520ea5e7da1a"`);
        await queryRunner.query(`ALTER TABLE "scrape_linkedin_person_item" DROP CONSTRAINT "FK_317e998bc8f1904a7cc9a240d7f"`);
        await queryRunner.query(`ALTER TABLE "user" DROP COLUMN "company_address"`);
        await queryRunner.query(`ALTER TABLE "campaign" ADD CONSTRAINT "FK_aa46cccd211f9a5cb7f168d19df" FOREIGN KEY ("lead_list_id") REFERENCES "lead_list"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "scrape_item" ADD CONSTRAINT "FK_2641db98ad667e9ba0c802dbdf2" FOREIGN KEY ("scrape_id") REFERENCES "scrape"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" ADD CONSTRAINT "FK_6b1938a0d2ea4d91a329e6e5704" FOREIGN KEY ("scrape_item_id") REFERENCES "scrape_item"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "lead_list_item" ADD CONSTRAINT "FK_4b55560120a18cb2fec148fa603" FOREIGN KEY ("lead_list_id") REFERENCES "lead_list"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "lead_list_linkedin_item" ADD CONSTRAINT "FK_4b2485a44ca9a5b080043ec2dd4" FOREIGN KEY ("scrape_linkedin_person_item_id") REFERENCES "scrape_linkedin_person_item"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "lead_list_linkedin_item" ADD CONSTRAINT "FK_5c47a90f05ff2db520ea5e7da1a" FOREIGN KEY ("lead_list_id") REFERENCES "lead_list"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "scrape_linkedin_person_item" ADD CONSTRAINT "FK_317e998bc8f1904a7cc9a240d7f" FOREIGN KEY ("scrape_id") REFERENCES "scrape"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
