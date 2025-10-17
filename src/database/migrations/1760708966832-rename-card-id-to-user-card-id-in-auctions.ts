import { MigrationInterface, QueryRunner } from 'typeorm';

export class RenameCardIdToUserCardIdInAuctions1760708966832
  implements MigrationInterface
{
  name = 'RenameCardIdToUserCardIdInAuctions1760708966832';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "auctions" DROP CONSTRAINT "FK_33432201c6864242fa980ab4a35"`,
    );
    await queryRunner.query(
      `ALTER TABLE "auctions" RENAME COLUMN "card_id" TO "user_card_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "auctions" ADD CONSTRAINT "FK_10deb719bb2a96525f0e6a6994a" FOREIGN KEY ("user_card_id") REFERENCES "users_cards"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "auctions" DROP CONSTRAINT "FK_10deb719bb2a96525f0e6a6994a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "auctions" RENAME COLUMN "user_card_id" TO "card_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "auctions" ADD CONSTRAINT "FK_33432201c6864242fa980ab4a35" FOREIGN KEY ("card_id") REFERENCES "users_cards"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }
}
