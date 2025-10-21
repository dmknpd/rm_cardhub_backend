import { MigrationInterface, QueryRunner } from "typeorm";

export class AddEndTimeToAuction1761032459298 implements MigrationInterface {
    name = 'AddEndTimeToAuction1761032459298'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "auctions" DROP COLUMN "duration_seconds"`);
        await queryRunner.query(`ALTER TABLE "auctions" ADD "min_duration_seconds" integer NOT NULL DEFAULT '3600'`);
        await queryRunner.query(`ALTER TABLE "auctions" ADD "end_time" TIMESTAMP WITH TIME ZONE NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "auctions" DROP COLUMN "end_time"`);
        await queryRunner.query(`ALTER TABLE "auctions" DROP COLUMN "min_duration_seconds"`);
        await queryRunner.query(`ALTER TABLE "auctions" ADD "duration_seconds" integer NOT NULL DEFAULT '3600'`);
    }

}
