import { MigrationInterface, QueryRunner } from "typeorm";

export class AddStatusMakeMethodEnumAndAddNullableToTransactionInPayments1761223079000 implements MigrationInterface {
    name = 'AddStatusMakeMethodEnumAndAddNullableToTransactionInPayments1761223079000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "payments" ADD "status" "public"."payments_status_enum" NOT NULL DEFAULT 'pending'`);
        await queryRunner.query(`ALTER TABLE "payments" DROP COLUMN "method"`);
        await queryRunner.query(`ALTER TABLE "payments" ADD "method" "public"."payments_method_enum" NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "payments" DROP COLUMN "method"`);
        await queryRunner.query(`ALTER TABLE "payments" ADD "method" character varying NOT NULL`);
        await queryRunner.query(`ALTER TABLE "payments" DROP COLUMN "status"`);
    }

}
