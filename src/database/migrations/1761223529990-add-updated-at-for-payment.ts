import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUpdatedAtForPayment1761223529990 implements MigrationInterface {
  name = 'AddUpdatedAtForPayment1761223529990';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "payments" ADD "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "payments" DROP COLUMN "updated_at"`);
  }
}
