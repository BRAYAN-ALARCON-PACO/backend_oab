import { MigrationInterface, QueryRunner } from 'typeorm';

export class AdministradorIdNivel1797470000000 implements MigrationInterface {
  name = 'AdministradorIdNivel1797470000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "administrador"
      ADD COLUMN "id_nivel" integer NULL
    `);
    await queryRunner.query(`
      UPDATE "administrador" a
      SET "id_nivel" = sub.min_nivel
      FROM (
        SELECT n.id_usuario_administrador AS id_admin,
               MIN(n.id_nivel) AS min_nivel
        FROM "nivel" n
        GROUP BY n.id_usuario_administrador
      ) sub
      WHERE a.id_usuario_administrador = sub.id_admin
    `);
    await queryRunner.query(`
      ALTER TABLE "administrador"
      ADD CONSTRAINT "FK_administrador_id_nivel"
      FOREIGN KEY ("id_nivel") REFERENCES "nivel"("id_nivel")
      ON DELETE RESTRICT ON UPDATE NO ACTION
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_administrador_id_nivel"
      ON "administrador" ("id_nivel")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."IDX_administrador_id_nivel"`);
    await queryRunner.query(
      `ALTER TABLE "administrador" DROP CONSTRAINT "FK_administrador_id_nivel"`,
    );
    await queryRunner.query(
      `ALTER TABLE "administrador" DROP COLUMN "id_nivel"`,
    );
  }
}
