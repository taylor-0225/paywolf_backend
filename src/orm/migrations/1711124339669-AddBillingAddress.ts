import {MigrationInterface, QueryRunner} from "typeorm";

export class AddBillingAddress1711124339669 implements MigrationInterface {
    name = 'AddBillingAddress1711124339669'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "billing_address" ("id" BIGSERIAL NOT NULL, "user_id" bigint NOT NULL, "phone" character varying, "first_name" character varying, "last_name" character varying, "vat_id" character varying, "address" character varying, "company_name" character varying, "company_address" character varying, "company_registration_number" character varying, "contact_person_name" character varying, "company_website" character varying, "country" character varying NOT NULL DEFAULT 'US', "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "userId" bigint, CONSTRAINT "PK_2a9547c7062edcb3034a1fb9ebf" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "billing_address" ADD CONSTRAINT "FK_0891304664247a5517efc4ab007" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "billing_address" DROP CONSTRAINT "FK_0891304664247a5517efc4ab007"`);
        await queryRunner.query(`DROP TABLE "billing_address"`);
    }

}
