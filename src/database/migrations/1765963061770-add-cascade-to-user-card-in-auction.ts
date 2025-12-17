import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCascadeToUserCardInAuction1765963061770 implements MigrationInterface {
    name = 'AddCascadeToUserCardInAuction1765963061770'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "auctions" DROP CONSTRAINT "FK_9d2baa5e98fa94b2b10f8da9630"`);
        await queryRunner.query(`ALTER TABLE "auctions" ADD CONSTRAINT "FK_9d2baa5e98fa94b2b10f8da9630" FOREIGN KEY ("user_card_id") REFERENCES "users_cards"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "auctions" DROP CONSTRAINT "FK_9d2baa5e98fa94b2b10f8da9630"`);
        await queryRunner.query(`ALTER TABLE "auctions" ADD CONSTRAINT "FK_9d2baa5e98fa94b2b10f8da9630" FOREIGN KEY ("user_card_id") REFERENCES "users_cards"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
