import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUniqueNameToCardSet1760452814702 implements MigrationInterface {
  name = 'AddUniqueNameToCardSet1760452814702';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "card_sets" ADD CONSTRAINT "UQ_fb96c3b4cc7b9e094c713960775" UNIQUE ("name")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "card_sets" DROP CONSTRAINT "UQ_fb96c3b4cc7b9e094c713960775"`,
    );
  }
}
