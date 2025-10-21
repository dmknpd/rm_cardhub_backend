import { MigrationInterface, QueryRunner } from 'typeorm';

export class ChangeUserCardAuctionRelationsToOneToMany1761047631085
  implements MigrationInterface
{
  name = 'ChangeUserCardAuctionRelationsToOneToMany1761047631085';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "auctions" DROP CONSTRAINT "FK_9d2baa5e98fa94b2b10f8da9630"`,
    );
    await queryRunner.query(
      `ALTER TABLE "auctions" DROP CONSTRAINT "REL_33432201c6864242fa980ab4a3"`,
    );
    await queryRunner.query(
      `ALTER TABLE "auctions" ADD CONSTRAINT "FK_9d2baa5e98fa94b2b10f8da9630" FOREIGN KEY ("user_card_id") REFERENCES "users_cards"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "auctions" DROP CONSTRAINT "FK_9d2baa5e98fa94b2b10f8da9630"`,
    );
    await queryRunner.query(
      `ALTER TABLE "auctions" ADD CONSTRAINT "REL_33432201c6864242fa980ab4a3" UNIQUE ("user_card_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "auctions" ADD CONSTRAINT "FK_9d2baa5e98fa94b2b10f8da9630" FOREIGN KEY ("user_card_id") REFERENCES "users_cards"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }
}
