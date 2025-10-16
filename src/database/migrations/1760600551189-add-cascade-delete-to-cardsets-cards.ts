import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCascadeDeleteToCardsetsCards1760600551189
  implements MigrationInterface
{
  name = 'AddCascadeDeleteToCardsetsCards1760600551189';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "card_sets_cards" DROP CONSTRAINT "FK_e8354cfc0c95dc858e7d0cecce2"`,
    );
    await queryRunner.query(
      `ALTER TABLE "card_sets_cards" DROP CONSTRAINT "FK_2f5402cb401025094757a6e6ccc"`,
    );
    await queryRunner.query(
      `ALTER TABLE "card_sets_cards" ADD CONSTRAINT "FK_e8354cfc0c95dc858e7d0cecce2" FOREIGN KEY ("card_set_id") REFERENCES "card_sets"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "card_sets_cards" ADD CONSTRAINT "FK_2f5402cb401025094757a6e6ccc" FOREIGN KEY ("card_id") REFERENCES "cards"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "card_sets_cards" DROP CONSTRAINT "FK_2f5402cb401025094757a6e6ccc"`,
    );
    await queryRunner.query(
      `ALTER TABLE "card_sets_cards" DROP CONSTRAINT "FK_e8354cfc0c95dc858e7d0cecce2"`,
    );
    await queryRunner.query(
      `ALTER TABLE "card_sets_cards" ADD CONSTRAINT "FK_2f5402cb401025094757a6e6ccc" FOREIGN KEY ("card_id") REFERENCES "cards"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "card_sets_cards" ADD CONSTRAINT "FK_e8354cfc0c95dc858e7d0cecce2" FOREIGN KEY ("card_set_id") REFERENCES "card_sets"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }
}
