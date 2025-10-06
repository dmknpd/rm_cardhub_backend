import { MigrationInterface, QueryRunner } from 'typeorm';

export class Init1759749787235 implements MigrationInterface {
  name = 'Init1759749787235';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "locations" ("id" SERIAL NOT NULL, "name" character varying(255) NOT NULL, "type" character varying(100) NOT NULL, "dimension" character varying(100) NOT NULL, "url" text NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_7cc1c9e3853b94816c094825e74" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "card_sets" ("id" SERIAL NOT NULL, "name" character varying(100) NOT NULL, "bonus_raiting" integer NOT NULL DEFAULT '0', "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_f0d2e7dd04def6de3b34be736c9" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "episodes" ("id" SERIAL NOT NULL, "name" character varying(255) NOT NULL, "air_date" TIMESTAMP NOT NULL, "episode" character varying(20) NOT NULL, "url" text NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_6a003fda8b0473fffc39cb831c7" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."cards_rarity_enum" AS ENUM('common', 'rare', 'epic', 'legendary')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."cards_source_enum" AS ENUM('api', 'custom')`,
    );
    await queryRunner.query(
      `CREATE TABLE "cards" ("id" SERIAL NOT NULL, "name" character varying(100) NOT NULL, "image" character varying(100), "character_type" character varying(50), "rarity" "public"."cards_rarity_enum" NOT NULL, "active" boolean NOT NULL DEFAULT false, "source" "public"."cards_source_enum" NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "created_by" integer, "location_id" integer, CONSTRAINT "UQ_6077bbed1f2d46517bb4f77d134" UNIQUE ("name"), CONSTRAINT "PK_5f3269634705fdff4a9935860fc" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "chats" ("id" SERIAL NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_0117647b3c4a4e5ff198aeb6206" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "messages" ("id" SERIAL NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "sender_id" integer, "chat_id" integer, CONSTRAINT "PK_18325f38ae6de43878487eff986" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "bids" ("id" SERIAL NOT NULL, "amount" integer NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "user_id" integer, "auction_id" integer, CONSTRAINT "PK_7950d066d322aab3a488ac39fe5" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "auctions" ("id" SERIAL NOT NULL, "start_price" integer NOT NULL, "min_bid_step" integer NOT NULL, "max_bid" integer, "duration_seconds" integer NOT NULL DEFAULT '3600', "extension_seconds" integer NOT NULL DEFAULT '60', "active" boolean NOT NULL DEFAULT true, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "created_by" integer, "card_id" integer, CONSTRAINT "REL_33432201c6864242fa980ab4a3" UNIQUE ("card_id"), CONSTRAINT "PK_87d2b34d4829f0519a5c5570368" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."transactions_type_enum" AS ENUM('deposit', 'auction_bid', 'auction_refund', 'auction_payment')`,
    );
    await queryRunner.query(
      `CREATE TABLE "transactions" ("id" SERIAL NOT NULL, "cp" integer NOT NULL, "price" numeric(10,2), "type" "public"."transactions_type_enum" NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "from_user_id" integer, "to_user_id" integer, "auction_id" integer, CONSTRAINT "PK_a219afd8dd77ed80f5a862f1db9" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."users_role_enum" AS ENUM('user', 'admin')`,
    );
    await queryRunner.query(
      `CREATE TABLE "users" ("id" SERIAL NOT NULL, "login" character varying(50) NOT NULL, "password" character varying(255) NOT NULL, "email" character varying(100) NOT NULL, "role" "public"."users_role_enum" NOT NULL DEFAULT 'user', "rating" integer NOT NULL DEFAULT '0', "last_visit_date" TIMESTAMP NOT NULL DEFAULT now(), "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "users_cards" ("id" SERIAL NOT NULL, "obtained_at" TIMESTAMP NOT NULL, "user_id" integer, "card_id" integer, CONSTRAINT "PK_c4f3cadb56d0dbac6b438058d4d" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "payment_methods" ("id" SERIAL NOT NULL, "method" character varying NOT NULL, "reference" character varying(100) NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "transaction_id" integer, CONSTRAINT "REL_79ad264f003a46c7bbaf4e9f4a" UNIQUE ("transaction_id"), CONSTRAINT "PK_34f9b8c6dfb4ac3559f7e2820d1" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "card_sets_cards" ("card_id" integer NOT NULL, "card_set_id" integer NOT NULL, CONSTRAINT "PK_d807bd36bd530e51d1fac9ea68b" PRIMARY KEY ("card_id", "card_set_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_2f5402cb401025094757a6e6cc" ON "card_sets_cards" ("card_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_e8354cfc0c95dc858e7d0cecce" ON "card_sets_cards" ("card_set_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "cards_episodes" ("card_id" integer NOT NULL, "episode_id" integer NOT NULL, CONSTRAINT "PK_81daa0f58b8c2508cd064f9827c" PRIMARY KEY ("card_id", "episode_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_d669300a6c6af1f5472bab8a7e" ON "cards_episodes" ("card_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_6a13133f6b39fe07dba42d0b29" ON "cards_episodes" ("episode_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "users_chats" ("user_id" integer NOT NULL, "chat_id" integer NOT NULL, CONSTRAINT "PK_fcb50519f862287eb48b8c30e4b" PRIMARY KEY ("user_id", "chat_id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_e0660504bfbae9466accc7c91f" ON "users_chats" ("user_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_96069fbdbdb77b59fbf424087c" ON "users_chats" ("chat_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "cards" ADD CONSTRAINT "FK_79fbe121b19f7fb04d794ba97cb" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "cards" ADD CONSTRAINT "FK_bf61c48a5a7296d73ebfb2f297e" FOREIGN KEY ("location_id") REFERENCES "locations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "messages" ADD CONSTRAINT "FK_22133395bd13b970ccd0c34ab22" FOREIGN KEY ("sender_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "messages" ADD CONSTRAINT "FK_7540635fef1922f0b156b9ef74f" FOREIGN KEY ("chat_id") REFERENCES "chats"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "bids" ADD CONSTRAINT "FK_cd7b0cdcb890ad457b676c0dfe8" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "bids" ADD CONSTRAINT "FK_7d24f04e55838b694acc9d35bfe" FOREIGN KEY ("auction_id") REFERENCES "auctions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "auctions" ADD CONSTRAINT "FK_d698a96760648bed2fbcba1f6f5" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "auctions" ADD CONSTRAINT "FK_33432201c6864242fa980ab4a35" FOREIGN KEY ("card_id") REFERENCES "users_cards"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "transactions" ADD CONSTRAINT "FK_2f91a8175c49ac211314033e208" FOREIGN KEY ("from_user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "transactions" ADD CONSTRAINT "FK_cab8dd57a6d6d100a21ddc74679" FOREIGN KEY ("to_user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "transactions" ADD CONSTRAINT "FK_bd1578426195a292ef0f8d2d715" FOREIGN KEY ("auction_id") REFERENCES "auctions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "users_cards" ADD CONSTRAINT "FK_ff014d8d02b6e24048708e32991" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "users_cards" ADD CONSTRAINT "FK_9955dc3e03f57eb7e81aff05ef6" FOREIGN KEY ("card_id") REFERENCES "cards"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "payment_methods" ADD CONSTRAINT "FK_79ad264f003a46c7bbaf4e9f4a7" FOREIGN KEY ("transaction_id") REFERENCES "transactions"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "card_sets_cards" ADD CONSTRAINT "FK_2f5402cb401025094757a6e6ccc" FOREIGN KEY ("card_id") REFERENCES "cards"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "card_sets_cards" ADD CONSTRAINT "FK_e8354cfc0c95dc858e7d0cecce2" FOREIGN KEY ("card_set_id") REFERENCES "card_sets"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "cards_episodes" ADD CONSTRAINT "FK_d669300a6c6af1f5472bab8a7eb" FOREIGN KEY ("card_id") REFERENCES "cards"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "cards_episodes" ADD CONSTRAINT "FK_6a13133f6b39fe07dba42d0b29a" FOREIGN KEY ("episode_id") REFERENCES "episodes"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "users_chats" ADD CONSTRAINT "FK_e0660504bfbae9466accc7c91f8" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`,
    );
    await queryRunner.query(
      `ALTER TABLE "users_chats" ADD CONSTRAINT "FK_96069fbdbdb77b59fbf424087c4" FOREIGN KEY ("chat_id") REFERENCES "chats"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "users_chats" DROP CONSTRAINT "FK_96069fbdbdb77b59fbf424087c4"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users_chats" DROP CONSTRAINT "FK_e0660504bfbae9466accc7c91f8"`,
    );
    await queryRunner.query(
      `ALTER TABLE "cards_episodes" DROP CONSTRAINT "FK_6a13133f6b39fe07dba42d0b29a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "cards_episodes" DROP CONSTRAINT "FK_d669300a6c6af1f5472bab8a7eb"`,
    );
    await queryRunner.query(
      `ALTER TABLE "card_sets_cards" DROP CONSTRAINT "FK_e8354cfc0c95dc858e7d0cecce2"`,
    );
    await queryRunner.query(
      `ALTER TABLE "card_sets_cards" DROP CONSTRAINT "FK_2f5402cb401025094757a6e6ccc"`,
    );
    await queryRunner.query(
      `ALTER TABLE "payment_methods" DROP CONSTRAINT "FK_79ad264f003a46c7bbaf4e9f4a7"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users_cards" DROP CONSTRAINT "FK_9955dc3e03f57eb7e81aff05ef6"`,
    );
    await queryRunner.query(
      `ALTER TABLE "users_cards" DROP CONSTRAINT "FK_ff014d8d02b6e24048708e32991"`,
    );
    await queryRunner.query(
      `ALTER TABLE "transactions" DROP CONSTRAINT "FK_bd1578426195a292ef0f8d2d715"`,
    );
    await queryRunner.query(
      `ALTER TABLE "transactions" DROP CONSTRAINT "FK_cab8dd57a6d6d100a21ddc74679"`,
    );
    await queryRunner.query(
      `ALTER TABLE "transactions" DROP CONSTRAINT "FK_2f91a8175c49ac211314033e208"`,
    );
    await queryRunner.query(
      `ALTER TABLE "auctions" DROP CONSTRAINT "FK_33432201c6864242fa980ab4a35"`,
    );
    await queryRunner.query(
      `ALTER TABLE "auctions" DROP CONSTRAINT "FK_d698a96760648bed2fbcba1f6f5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "bids" DROP CONSTRAINT "FK_7d24f04e55838b694acc9d35bfe"`,
    );
    await queryRunner.query(
      `ALTER TABLE "bids" DROP CONSTRAINT "FK_cd7b0cdcb890ad457b676c0dfe8"`,
    );
    await queryRunner.query(
      `ALTER TABLE "messages" DROP CONSTRAINT "FK_7540635fef1922f0b156b9ef74f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "messages" DROP CONSTRAINT "FK_22133395bd13b970ccd0c34ab22"`,
    );
    await queryRunner.query(
      `ALTER TABLE "cards" DROP CONSTRAINT "FK_bf61c48a5a7296d73ebfb2f297e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "cards" DROP CONSTRAINT "FK_79fbe121b19f7fb04d794ba97cb"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_96069fbdbdb77b59fbf424087c"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_e0660504bfbae9466accc7c91f"`,
    );
    await queryRunner.query(`DROP TABLE "users_chats"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_6a13133f6b39fe07dba42d0b29"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_d669300a6c6af1f5472bab8a7e"`,
    );
    await queryRunner.query(`DROP TABLE "cards_episodes"`);
    await queryRunner.query(
      `DROP INDEX "public"."IDX_e8354cfc0c95dc858e7d0cecce"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_2f5402cb401025094757a6e6cc"`,
    );
    await queryRunner.query(`DROP TABLE "card_sets_cards"`);
    await queryRunner.query(`DROP TABLE "payment_methods"`);
    await queryRunner.query(`DROP TABLE "users_cards"`);
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP TYPE "public"."users_role_enum"`);
    await queryRunner.query(`DROP TABLE "transactions"`);
    await queryRunner.query(`DROP TYPE "public"."transactions_type_enum"`);
    await queryRunner.query(`DROP TABLE "auctions"`);
    await queryRunner.query(`DROP TABLE "bids"`);
    await queryRunner.query(`DROP TABLE "messages"`);
    await queryRunner.query(`DROP TABLE "chats"`);
    await queryRunner.query(`DROP TABLE "cards"`);
    await queryRunner.query(`DROP TYPE "public"."cards_source_enum"`);
    await queryRunner.query(`DROP TYPE "public"."cards_rarity_enum"`);
    await queryRunner.query(`DROP TABLE "episodes"`);
    await queryRunner.query(`DROP TABLE "card_sets"`);
    await queryRunner.query(`DROP TABLE "locations"`);
  }
}
