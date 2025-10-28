import { MigrationInterface, QueryRunner } from "typeorm";

export class AddDeleteOnCascadeForChat1761652739212 implements MigrationInterface {
    name = 'AddDeleteOnCascadeForChat1761652739212'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "messages" DROP CONSTRAINT "FK_7540635fef1922f0b156b9ef74f"`);
        await queryRunner.query(`ALTER TABLE "users_chats" DROP CONSTRAINT "FK_e0660504bfbae9466accc7c91f8"`);
        await queryRunner.query(`ALTER TABLE "users_chats" DROP CONSTRAINT "FK_96069fbdbdb77b59fbf424087c4"`);
        await queryRunner.query(`ALTER TABLE "messages" ALTER COLUMN "chat_id" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "messages" ADD CONSTRAINT "FK_7540635fef1922f0b156b9ef74f" FOREIGN KEY ("chat_id") REFERENCES "chats"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "users_chats" ADD CONSTRAINT "FK_96069fbdbdb77b59fbf424087c4" FOREIGN KEY ("chat_id") REFERENCES "chats"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "users_chats" ADD CONSTRAINT "FK_e0660504bfbae9466accc7c91f8" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users_chats" DROP CONSTRAINT "FK_e0660504bfbae9466accc7c91f8"`);
        await queryRunner.query(`ALTER TABLE "users_chats" DROP CONSTRAINT "FK_96069fbdbdb77b59fbf424087c4"`);
        await queryRunner.query(`ALTER TABLE "messages" DROP CONSTRAINT "FK_7540635fef1922f0b156b9ef74f"`);
        await queryRunner.query(`ALTER TABLE "messages" ALTER COLUMN "chat_id" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "users_chats" ADD CONSTRAINT "FK_96069fbdbdb77b59fbf424087c4" FOREIGN KEY ("chat_id") REFERENCES "chats"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "users_chats" ADD CONSTRAINT "FK_e0660504bfbae9466accc7c91f8" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE`);
        await queryRunner.query(`ALTER TABLE "messages" ADD CONSTRAINT "FK_7540635fef1922f0b156b9ef74f" FOREIGN KEY ("chat_id") REFERENCES "chats"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
    }

}
