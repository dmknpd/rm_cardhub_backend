import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddConstrainsAndRemoveUrlFromLocationsAndEpisodes1760622297685
  implements MigrationInterface
{
  name = 'AddConstrainsAndRemoveUrlFromLocationsAndEpisodes1760622297685';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "locations" DROP COLUMN "url"`);
    await queryRunner.query(`ALTER TABLE "episodes" DROP COLUMN "url"`);
    await queryRunner.query(
      `ALTER TABLE "locations" ADD CONSTRAINT "UQ_227023051ab1fedef7a3b6c7e2a" UNIQUE ("name")`,
    );
    await queryRunner.query(
      `ALTER TABLE "locations" ALTER COLUMN "type" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "locations" ALTER COLUMN "dimension" DROP NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "episodes" ADD CONSTRAINT "UQ_f52ba37582d914058c2ac0a4819" UNIQUE ("episode")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "episodes" DROP CONSTRAINT "UQ_f52ba37582d914058c2ac0a4819"`,
    );
    await queryRunner.query(
      `ALTER TABLE "locations" ALTER COLUMN "dimension" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "locations" ALTER COLUMN "type" SET NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE "locations" DROP CONSTRAINT "UQ_227023051ab1fedef7a3b6c7e2a"`,
    );
    await queryRunner.query(`ALTER TABLE "episodes" ADD "url" text NOT NULL`);
    await queryRunner.query(`ALTER TABLE "locations" ADD "url" text NOT NULL`);
  }
}
