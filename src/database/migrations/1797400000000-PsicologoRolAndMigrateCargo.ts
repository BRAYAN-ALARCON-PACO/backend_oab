import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Tabla psicologo, rol `psicologo` y migración de administradores con cargo PSICOLOGO legacy.
 */
export class PsicologoRolAndMigrateCargo1797400000000
  implements MigrationInterface
{
  name = 'PsicologoRolAndMigrateCargo1797400000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "psicologo" (
        "id_usuario_psicologo" integer NOT NULL,
        "especialidad" character varying(150) NOT NULL,
        CONSTRAINT "PK_psicologo" PRIMARY KEY ("id_usuario_psicologo"),
        CONSTRAINT "FK_psicologo_usuario" FOREIGN KEY ("id_usuario_psicologo")
          REFERENCES "usuario"("id_usuario") ON DELETE CASCADE ON UPDATE NO ACTION
      )
    `);

    await queryRunner.query(`
      INSERT INTO "rol" ("nombre", "activo", "descripcion", "fecha_creacion")
      SELECT 'psicologo', true,
        'Administra el test vocacional y el catálogo de carreras, y revisa y aprueba los informes de orientación',
        now()
      WHERE NOT EXISTS (SELECT 1 FROM "rol" WHERE "nombre" = 'psicologo')
    `);

    await queryRunner.query(`
      INSERT INTO "psicologo" ("id_usuario_psicologo", "especialidad")
      SELECT
        a."id_usuario_administrador",
        COALESCE(NULLIF(trim(a."descripcion"), ''), 'Orientación vocacional')
      FROM "administrador" a
      WHERE a."cargo"::text = 'PSICOLOGO'
      ON CONFLICT ("id_usuario_psicologo") DO NOTHING
    `);

    await queryRunner.query(`
      UPDATE "usuario" u
      SET "id_rol" = r."id_rol"
      FROM "administrador" a
      INNER JOIN "rol" r ON r."nombre" = 'psicologo'
      WHERE a."id_usuario_administrador" = u."id_usuario"
        AND a."cargo"::text = 'PSICOLOGO'
    `);

    await queryRunner.query(`
      UPDATE "informe_vocacional" iv
      SET "id_usuario_administrador" = NULL
      WHERE iv."id_usuario_administrador" IN (
        SELECT a."id_usuario_administrador"
        FROM "administrador" a
        WHERE a."cargo"::text = 'PSICOLOGO'
      )
    `);

    await queryRunner.query(`
      UPDATE "permiso" p
      SET "id_usuario_administrador" = NULL
      WHERE p."id_usuario_administrador" IN (
        SELECT a."id_usuario_administrador"
        FROM "administrador" a
        WHERE a."cargo"::text = 'PSICOLOGO'
      )
    `);

    await queryRunner.query(`
      DELETE FROM "administrador" WHERE "cargo"::text = 'PSICOLOGO'
    `);

    await queryRunner.query(`
      UPDATE "administrador" a
      SET "cargo" = 'SECRETARIA'
      WHERE a."cargo"::text NOT IN ('DIRECCION', 'SECRETARIA')
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "psicologo"`);
  }
}