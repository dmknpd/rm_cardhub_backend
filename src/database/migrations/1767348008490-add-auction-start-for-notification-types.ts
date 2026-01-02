import { MigrationInterface, QueryRunner } from "typeorm";

export class AddAuctionStartForNotificationTypes1767348008490 implements MigrationInterface {
    name = 'AddAuctionStartForNotificationTypes1767348008490'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TYPE "public"."notifications_type_enum" RENAME TO "notifications_type_enum_old"`);
        await queryRunner.query(`CREATE TYPE "public"."notifications_type_enum" AS ENUM('cardAcquired', 'cardRemoved', 'cardSetCompleted', 'cardSetBroken', 'auctionStarted', 'auctionEnded', 'auctionCanceled', 'bidOutbid', 'bidRefund')`);
        await queryRunner.query(`ALTER TABLE "notifications" ALTER COLUMN "type" TYPE "public"."notifications_type_enum" USING "type"::"text"::"public"."notifications_type_enum"`);
        await queryRunner.query(`DROP TYPE "public"."notifications_type_enum_old"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."notifications_type_enum_old" AS ENUM('cardAcquired', 'cardRemoved', 'cardSetCompleted', 'cardSetBroken', 'auctionEnded', 'auctionCanceled', 'bidOutbid', 'bidRefund')`);
        await queryRunner.query(`ALTER TABLE "notifications" ALTER COLUMN "type" TYPE "public"."notifications_type_enum_old" USING "type"::"text"::"public"."notifications_type_enum_old"`);
        await queryRunner.query(`DROP TYPE "public"."notifications_type_enum"`);
        await queryRunner.query(`ALTER TYPE "public"."notifications_type_enum_old" RENAME TO "notifications_type_enum"`);
    }

}
