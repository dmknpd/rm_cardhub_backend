import { MigrationInterface, QueryRunner } from 'typeorm';

export class RenameCardSetBonusRaitingToBonusRating1760451777159
  implements MigrationInterface
{
  name = 'RenameCardSetBonusRaitingToBonusRating1760451777159';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "card_sets" RENAME COLUMN "bonus_raiting" TO "bonus_rating"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "card_sets" RENAME COLUMN "bonus_rating" TO "bonus_raiting"`,
    );
  }
}
