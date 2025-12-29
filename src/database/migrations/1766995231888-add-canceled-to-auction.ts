import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCanceledToAuction1766995231888 implements MigrationInterface {
    name = 'AddCanceledToAuction1766995231888'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "auctions" ADD "canceled" boolean NOT NULL DEFAULT false`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "auctions" DROP COLUMN "canceled"`);
    }

}
