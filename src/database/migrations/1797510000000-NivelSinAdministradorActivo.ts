import { MigrationInterface, QueryRunner } from 'typeorm';

export class NivelSinAdministradorActivo1797510000000 implements MigrationInterface {
  name = 'NivelSinAdministradorActivo1797510000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "nivel" DROP CONSTRAINT IF EXISTS "FK_123632dc2ea6a89998c7c1514c7"`,
    );
    await queryRunner.query(
      `ALTER TABLE "nivel" DROP COLUMN IF EXISTS "id_usuario_administrador"`,
    );
    await queryRunner.query(
      `ALTER TABLE "nivel" DROP COLUMN IF EXISTS "activo"`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "nivel" ADD COLUMN IF NOT EXISTS "activo" boolean NOT NULL DEFAULT true`,
    );
    await queryRunner.query(
      `ALTER TABLE "nivel" ADD COLUMN IF NOT EXISTS "id_usuario_administrador" integer`,
    );
    await queryRunner.query(`
      UPDATE "nivel" n
      SET "id_usuario_administrador" = sub.id_admin
      FROM (
        SELECT DISTINCT ON (a."id_nivel")
          a."id_nivel",
          a."id_usuario_administrador" AS id_admin
        FROM "administrador" a
        WHERE a."id_nivel" IS NOT NULL
          AND a."cargo"::text = 'DIRECCION'
        ORDER BY a."id_nivel", a."id_usuario_administrador" ASC
      ) sub
      WHERE n."id_nivel" = sub."id_nivel"
    `);
    await queryRunner.query(`
      ALTER TABLE "nivel"
      ALTER COLUMN "id_usuario_administrador" SET NOT NULL
    `);
    await queryRunner.query(`
      ALTER TABLE "nivel"
      ADD CONSTRAINT "FK_123632dc2ea6a89998c7c1514c7"
      FOREIGN KEY ("id_usuario_administrador")
      REFERENCES "administrador"("id_usuario_administrador")
      ON DELETE RESTRICT ON UPDATE NO ACTION
    `);
  }
}
