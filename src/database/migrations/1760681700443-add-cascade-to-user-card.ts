import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCascadeToUserCard1760681700443 implements MigrationInterface {
  name = 'AddCascadeToUserCard1760681700443';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users_cards" DROP CONSTRAINT "FK_9955dc3e03f57eb7e81aff05ef6"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users_cards" ADD CONSTRAINT "FK_9955dc3e03f57eb7e81aff05ef6" FOREIGN KEY ("card_id") REFERENCES "cards"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users_cards" DROP CONSTRAINT "FK_9955dc3e03f57eb7e81aff05ef6"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users_cards" ADD CONSTRAINT "FK_9955dc3e03f57eb7e81aff05ef6" FOREIGN KEY ("card_id") REFERENCES "cards"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }
}
