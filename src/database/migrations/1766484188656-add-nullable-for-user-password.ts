import { MigrationInterface, QueryRunner } from "typeorm";

export class AddNullableForUserPassword1766484188656 implements MigrationInterface {
    name = 'AddNullableForUserPassword1766484188656'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "password" DROP NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "password" SET NOT NULL`);
    }

}
