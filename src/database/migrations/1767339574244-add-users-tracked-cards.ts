import { MigrationInterface, QueryRunner } from "typeorm";

export class AddUsersTrackedCards1767339574244 implements MigrationInterface {
    name = 'AddUsersTrackedCards1767339574244'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "users_tracked_cards" ("user_id" integer NOT NULL, "card_id" integer NOT NULL, CONSTRAINT "PK_0bd664b7d541900f005b2c10b5f" PRIMARY KEY ("user_id", "card_id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_e9ca70d07c58b4e1d40d501f6d" ON "users_tracked_cards" ("user_id") `);
        await queryRunner.query(`CREATE INDEX "IDX_7303bae74a70de7ccda1d091ef" ON "users_tracked_cards" ("card_id") `);
        await queryRunner.query(`ALTER TABLE "users_tracked_cards" ADD CONSTRAINT "FK_e9ca70d07c58b4e1d40d501f6d4" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "users_tracked_cards" ADD CONSTRAINT "FK_7303bae74a70de7ccda1d091ef9" FOREIGN KEY ("card_id") REFERENCES "cards"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users_tracked_cards" DROP CONSTRAINT "FK_7303bae74a70de7ccda1d091ef9"`);
        await queryRunner.query(`ALTER TABLE "users_tracked_cards" DROP CONSTRAINT "FK_e9ca70d07c58b4e1d40d501f6d4"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_7303bae74a70de7ccda1d091ef"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_e9ca70d07c58b4e1d40d501f6d"`);
        await queryRunner.query(`DROP TABLE "users_tracked_cards"`);
    }

}
