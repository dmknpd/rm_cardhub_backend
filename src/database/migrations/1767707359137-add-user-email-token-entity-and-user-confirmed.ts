import { MigrationInterface, QueryRunner } from "typeorm";

export class AddUserEmailTokenEntityAndUserConfirmed1767707359137 implements MigrationInterface {
    name = 'AddUserEmailTokenEntityAndUserConfirmed1767707359137'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "user_email_tokens" ("id" SERIAL NOT NULL, "token" character varying NOT NULL, "expires_at" TIMESTAMP NOT NULL, "userId" integer, CONSTRAINT "REL_2fd9743eb76cacb591d382a468" UNIQUE ("userId"), CONSTRAINT "PK_de2e4844b4dfd96719a459a495d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "users" ADD "confirmed" boolean NOT NULL DEFAULT false`);
        await queryRunner.query(`ALTER TABLE "user_email_tokens" ADD CONSTRAINT "FK_2fd9743eb76cacb591d382a468b" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "user_email_tokens" DROP CONSTRAINT "FK_2fd9743eb76cacb591d382a468b"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "confirmed"`);
        await queryRunner.query(`DROP TABLE "user_email_tokens"`);
    }

}
