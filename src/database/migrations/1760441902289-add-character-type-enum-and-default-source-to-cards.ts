import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCharacterTypeEnumAndDefaultSourceToCards1760441902289 implements MigrationInterface {
    name = 'AddCharacterTypeEnumAndDefaultSourceToCards1760441902289'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "cards" DROP COLUMN "character_type"`);
        await queryRunner.query(`ALTER TABLE "cards" ADD "character_type" character varying NOT NULL DEFAULT 'unknown'`);
        await queryRunner.query(`ALTER TABLE "cards" ALTER COLUMN "rarity" SET DEFAULT 'common'`);
        await queryRunner.query(`ALTER TABLE "cards" ALTER COLUMN "source" SET DEFAULT 'custom'`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "cards" ALTER COLUMN "source" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "cards" ALTER COLUMN "rarity" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "cards" DROP COLUMN "character_type"`);
        await queryRunner.query(`ALTER TABLE "cards" ADD "character_type" character varying(50)`);
    }

}
