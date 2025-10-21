import { MigrationInterface, QueryRunner } from 'typeorm';

export class ChangeTimestampToTimestampz1761032155908
  implements MigrationInterface
{
  name = 'ChangeTimestampToTimestampz1761032155908';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE "locations" DROP COLUMN "created_at"`);
    await queryRunner.query(
      `ALTER TABLE "locations" ADD "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(`ALTER TABLE "card_sets" DROP COLUMN "created_at"`);
    await queryRunner.query(
      `ALTER TABLE "card_sets" ADD "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(`ALTER TABLE "card_sets" DROP COLUMN "updated_at"`);
    await queryRunner.query(
      `ALTER TABLE "card_sets" ADD "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(`ALTER TABLE "episodes" DROP COLUMN "created_at"`);
    await queryRunner.query(
      `ALTER TABLE "episodes" ADD "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(`ALTER TABLE "bids" DROP COLUMN "created_at"`);
    await queryRunner.query(
      `ALTER TABLE "bids" ADD "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(`ALTER TABLE "auctions" DROP COLUMN "created_at"`);
    await queryRunner.query(
      `ALTER TABLE "auctions" ADD "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(`ALTER TABLE "auctions" DROP COLUMN "updated_at"`);
    await queryRunner.query(
      `ALTER TABLE "auctions" ADD "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "users_cards" DROP COLUMN "obtained_at"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users_cards" ADD "obtained_at" TIMESTAMP WITH TIME ZONE NOT NULL`,
    );
    await queryRunner.query(`ALTER TABLE "cards" DROP COLUMN "created_at"`);
    await queryRunner.query(
      `ALTER TABLE "cards" ADD "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(`ALTER TABLE "cards" DROP COLUMN "updated_at"`);
    await queryRunner.query(
      `ALTER TABLE "cards" ADD "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(`ALTER TABLE "chats" DROP COLUMN "created_at"`);
    await queryRunner.query(
      `ALTER TABLE "chats" ADD "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(`ALTER TABLE "chats" DROP COLUMN "updated_at"`);
    await queryRunner.query(
      `ALTER TABLE "chats" ADD "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(`ALTER TABLE "messages" DROP COLUMN "created_at"`);
    await queryRunner.query(
      `ALTER TABLE "messages" ADD "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "transactions" DROP COLUMN "created_at"`,
    );
    await queryRunner.query(
      `ALTER TABLE "transactions" ADD "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "created_at"`);
    await queryRunner.query(
      `ALTER TABLE "users" ADD "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "updated_at"`);
    await queryRunner.query(
      `ALTER TABLE "users" ADD "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_refresh_tokens" DROP COLUMN "expires_at"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_refresh_tokens" ADD "expires_at" TIMESTAMP WITH TIME ZONE`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_refresh_tokens" DROP COLUMN "created_at"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_refresh_tokens" ADD "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "payment_methods" DROP COLUMN "created_at"`,
    );
    await queryRunner.query(
      `ALTER TABLE "payment_methods" ADD "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "payment_methods" DROP COLUMN "created_at"`,
    );
    await queryRunner.query(
      `ALTER TABLE "payment_methods" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_refresh_tokens" DROP COLUMN "created_at"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_refresh_tokens" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_refresh_tokens" DROP COLUMN "expires_at"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_refresh_tokens" ADD "expires_at" TIMESTAMP`,
    );
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "updated_at"`);
    await queryRunner.query(
      `ALTER TABLE "users" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "created_at"`);
    await queryRunner.query(
      `ALTER TABLE "users" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "transactions" DROP COLUMN "created_at"`,
    );
    await queryRunner.query(
      `ALTER TABLE "transactions" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(`ALTER TABLE "messages" DROP COLUMN "created_at"`);
    await queryRunner.query(
      `ALTER TABLE "messages" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(`ALTER TABLE "chats" DROP COLUMN "updated_at"`);
    await queryRunner.query(
      `ALTER TABLE "chats" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(`ALTER TABLE "chats" DROP COLUMN "created_at"`);
    await queryRunner.query(
      `ALTER TABLE "chats" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(`ALTER TABLE "cards" DROP COLUMN "updated_at"`);
    await queryRunner.query(
      `ALTER TABLE "cards" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(`ALTER TABLE "cards" DROP COLUMN "created_at"`);
    await queryRunner.query(
      `ALTER TABLE "cards" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(
      `ALTER TABLE "users_cards" DROP COLUMN "obtained_at"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users_cards" ADD "obtained_at" TIMESTAMP NOT NULL`,
    );
    await queryRunner.query(`ALTER TABLE "auctions" DROP COLUMN "updated_at"`);
    await queryRunner.query(
      `ALTER TABLE "auctions" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(`ALTER TABLE "auctions" DROP COLUMN "created_at"`);
    await queryRunner.query(
      `ALTER TABLE "auctions" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(`ALTER TABLE "bids" DROP COLUMN "created_at"`);
    await queryRunner.query(
      `ALTER TABLE "bids" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(`ALTER TABLE "episodes" DROP COLUMN "created_at"`);
    await queryRunner.query(
      `ALTER TABLE "episodes" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(`ALTER TABLE "card_sets" DROP COLUMN "updated_at"`);
    await queryRunner.query(
      `ALTER TABLE "card_sets" ADD "updated_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(`ALTER TABLE "card_sets" DROP COLUMN "created_at"`);
    await queryRunner.query(
      `ALTER TABLE "card_sets" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
    await queryRunner.query(`ALTER TABLE "locations" DROP COLUMN "created_at"`);
    await queryRunner.query(
      `ALTER TABLE "locations" ADD "created_at" TIMESTAMP NOT NULL DEFAULT now()`,
    );
  }
}
