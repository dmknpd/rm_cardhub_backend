import { MigrationInterface, QueryRunner } from 'typeorm';

export class ChangePaymentMethodsToPaymentsAndRemovePriceFromTransactionsToPayments1761132239017
  implements MigrationInterface
{
  name =
    'ChangePaymentMethodsToPaymentsAndRemovePriceFromTransactionsToPayments1761132239017';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.renameTable('payment_methods', 'payments');

    await queryRunner.query(
      `ALTER TABLE "payments" ADD "amount" numeric(10,2) NOT NULL`,
    );

    await queryRunner.query(
      `CREATE TYPE "public"."payments_method_enum" AS ENUM('paypal', 'stripe')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."payments_status_enum" AS ENUM('pending', 'completed', 'failed')`,
    );
    await queryRunner.query(`ALTER TABLE "transactions" DROP COLUMN "price"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "transactions" ADD "price" numeric(10,2)`,
    );
    await queryRunner.query(`DROP TYPE "public"."payments_status_enum"`);
    await queryRunner.query(`DROP TYPE "public"."payments_method_enum"`);

    await queryRunner.renameTable('payments', 'payment_methods');
  }
}
