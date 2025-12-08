import { MigrationInterface, QueryRunner } from "typeorm";

export class AddDefaultValueForLocations1763136693058 implements MigrationInterface {
    name = 'AddDefaultValueForLocations1763136693058'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "locations" ALTER COLUMN "type" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "locations" ALTER COLUMN "type" SET DEFAULT 'unknown'`);
        await queryRunner.query(`ALTER TABLE "locations" ALTER COLUMN "dimension" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "locations" ALTER COLUMN "dimension" SET DEFAULT 'unknown'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "locations" ALTER COLUMN "dimension" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "locations" ALTER COLUMN "dimension" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "locations" ALTER COLUMN "type" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "locations" ALTER COLUMN "type" DROP NOT NULL`);
    }

}
