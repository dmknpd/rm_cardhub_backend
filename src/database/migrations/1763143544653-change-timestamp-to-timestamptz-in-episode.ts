import { MigrationInterface, QueryRunner } from "typeorm";

export class ChangeTimestampToTimestamptzInEpisode1763143544653 implements MigrationInterface {
    name = 'ChangeTimestampToTimestamptzInEpisode1763143544653'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "episodes" DROP COLUMN "air_date"`);
        await queryRunner.query(`ALTER TABLE "episodes" ADD "air_date" TIMESTAMP WITH TIME ZONE NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "episodes" DROP COLUMN "air_date"`);
        await queryRunner.query(`ALTER TABLE "episodes" ADD "air_date" TIMESTAMP NOT NULL`);
    }

}
