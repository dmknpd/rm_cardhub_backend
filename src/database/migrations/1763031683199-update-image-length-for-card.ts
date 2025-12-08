import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateImageLengthForCard1763031683199 implements MigrationInterface {
    name = 'UpdateImageLengthForCard1763031683199'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users_chats" DROP CONSTRAINT "FK_96069fbdbdb77b59fbf424087c4"`);
        await queryRunner.query(`ALTER TABLE "users_chats" DROP CONSTRAINT "FK_e0660504bfbae9466accc7c91f8"`);
        await queryRunner.query(`ALTER TABLE "cards" DROP COLUMN "image"`);
        await queryRunner.query(`ALTER TABLE "cards" ADD "image" character varying(500)`);
        await queryRunner.query(`ALTER TABLE "users_chats" ADD CONSTRAINT "FK_e0660504bfbae9466accc7c91f8" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "users_chats" ADD CONSTRAINT "FK_96069fbdbdb77b59fbf424087c4" FOREIGN KEY ("chat_id") REFERENCES "chats"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users_chats" DROP CONSTRAINT "FK_96069fbdbdb77b59fbf424087c4"`);
        await queryRunner.query(`ALTER TABLE "users_chats" DROP CONSTRAINT "FK_e0660504bfbae9466accc7c91f8"`);
        await queryRunner.query(`ALTER TABLE "cards" DROP COLUMN "image"`);
        await queryRunner.query(`ALTER TABLE "cards" ADD "image" character varying(100)`);
        await queryRunner.query(`ALTER TABLE "users_chats" ADD CONSTRAINT "FK_e0660504bfbae9466accc7c91f8" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "users_chats" ADD CONSTRAINT "FK_96069fbdbdb77b59fbf424087c4" FOREIGN KEY ("chat_id") REFERENCES "chats"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
    }

}
