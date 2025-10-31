import { MigrationInterface, QueryRunner } from "typeorm";

export class AddContentToMessage1761639463995 implements MigrationInterface {
    name = 'AddContentToMessage1761639463995'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "messages" ADD "content" text NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "messages" DROP COLUMN "content"`);
    }

}
