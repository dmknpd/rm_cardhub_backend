import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserRefreshTokens1759843732170 implements MigrationInterface {
  name = 'AddUserRefreshTokens1759843732170';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "user_refresh_tokens" ("id" SERIAL NOT NULL, "token" character varying(255) NOT NULL, "device" character varying(100), "ip" character varying(45), "expires_at" TIMESTAMP, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "user_id" integer, CONSTRAINT "PK_c5f5cf35bd8aabd1ebe9bb13409" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_refresh_tokens" ADD CONSTRAINT "FK_15ffbf3cf712c581611caf2130a" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "user_refresh_tokens" DROP CONSTRAINT "FK_15ffbf3cf712c581611caf2130a"`,
    );
    await queryRunner.query(`DROP TABLE "user_refresh_tokens"`);
  }
}
