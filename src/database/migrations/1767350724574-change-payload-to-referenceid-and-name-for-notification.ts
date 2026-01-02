import { MigrationInterface, QueryRunner } from "typeorm";

export class ChangePayloadToReferenceidAndNameForNotification1767350724574 implements MigrationInterface {
    name = 'ChangePayloadToReferenceidAndNameForNotification1767350724574'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "notifications" DROP COLUMN "payload"`);
        await queryRunner.query(`ALTER TABLE "notifications" ADD "referenceId" integer NOT NULL`);
        await queryRunner.query(`ALTER TABLE "notifications" ADD "name" character varying(100)`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "notifications" DROP COLUMN "name"`);
        await queryRunner.query(`ALTER TABLE "notifications" DROP COLUMN "referenceId"`);
        await queryRunner.query(`ALTER TABLE "notifications" ADD "payload" jsonb`);
    }

}
