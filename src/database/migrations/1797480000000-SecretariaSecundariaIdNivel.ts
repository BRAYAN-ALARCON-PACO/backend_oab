import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Asigna a la secretaría de secundaria (admin.secretaria / Carla Rojas)
 * el id_nivel del nivel cuyo nombre corresponde a secundaria.
 */
export class SecretariaSecundariaIdNivel1797480000000
  implements MigrationInterface
{
  name = 'SecretariaSecundariaIdNivel1797480000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE "administrador" a
      SET "id_nivel" = (
        SELECT n."id_nivel"
        FROM "nivel" n
        WHERE lower(n."nombre") LIKE '%secundaria%'
        ORDER BY n."id_nivel" ASC
        LIMIT 1
      )
      FROM "usuario" u
      WHERE a."id_usuario_administrador" = u."id_usuario"
        AND EXISTS (
          SELECT 1
          FROM "nivel" n
          WHERE lower(n."nombre") LIKE '%secundaria%'
        )
        AND (
          lower(u."username") = 'admin.secretaria'
          OR (
            lower(trim(u."nombre")) = 'carla'
            AND lower(trim(u."paterno")) = 'rojas'
            AND a."cargo"::text = 'SECRETARIA'
          )
        )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE "administrador" a
      SET "id_nivel" = NULL
      FROM "usuario" u
      WHERE a."id_usuario_administrador" = u."id_usuario"
        AND (
          lower(u."username") = 'admin.secretaria'
          OR (
            lower(trim(u."nombre")) = 'carla'
            AND lower(trim(u."paterno")) = 'rojas'
            AND a."cargo"::text = 'SECRETARIA'
          )
        )
    `);
  }
}
