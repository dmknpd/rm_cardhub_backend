import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCheckoutUrlToPayments1761234253373 implements MigrationInterface {
    name = 'AddCheckoutUrlToPayments1761234253373'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "payments" ADD "checkoutUrl" text NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "payments" DROP COLUMN "checkoutUrl"`);
    }

}
