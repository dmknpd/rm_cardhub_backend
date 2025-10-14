import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUniqueLoginToUser1760360294982 implements MigrationInterface {
  name = 'AddUniqueLoginToUser1760360294982';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" ADD CONSTRAINT "UQ_2d443082eccd5198f95f2a36e2c" UNIQUE ("login")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users" DROP CONSTRAINT "UQ_2d443082eccd5198f95f2a36e2c"`,
    );
  }
}
