import { MigrationInterface, QueryRunner } from "typeorm";

export class AddIsReadToMessage1767600025750 implements MigrationInterface {
    name = 'AddIsReadToMessage1767600025750'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "messages" ADD "isRead" boolean NOT NULL DEFAULT false`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "messages" DROP COLUMN "isRead"`);
    }

}
