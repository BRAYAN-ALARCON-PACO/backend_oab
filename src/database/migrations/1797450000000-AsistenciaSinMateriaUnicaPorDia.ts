import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Una fila de asistencia por (estudiante, fecha). Elimina id_materia.
 * Colapsa duplicados con prioridad PERMISO > FALTA > ATRASO > PRESENTE.
 */
export class AsistenciaSinMateriaUnicaPorDia1797450000000 implements MigrationInterface {
  name = 'AsistenciaSinMateriaUnicaPorDia1797450000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DELETE FROM asistencia
      WHERE id_asistencia IN (
        SELECT id_asistencia FROM (
          SELECT id_asistencia,
            ROW_NUMBER() OVER (
              PARTITION BY id_usuario_estudiante, fecha
              ORDER BY
                CASE estado
                  WHEN 'PERMISO' THEN 1
                  WHEN 'FALTA' THEN 2
                  WHEN 'ATRASO' THEN 3
                  WHEN 'PRESENTE' THEN 4
                  ELSE 5
                END,
                id_asistencia DESC
            ) AS rn
          FROM asistencia
        ) sub
        WHERE sub.rn > 1
      )
    `);
    await queryRunner.query(
      `DROP INDEX IF EXISTS "UQ_asistencia_estudiante_fecha_materia"`,
    );
    await queryRunner.query(
      `ALTER TABLE "asistencia" DROP CONSTRAINT IF EXISTS "FK_asistencia_materia"`,
    );
    await queryRunner.query(
      `ALTER TABLE "asistencia" DROP COLUMN IF EXISTS "id_materia"`,
    );
    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "UQ_asistencia_estudiante_fecha"
      ON "asistencia" ("id_usuario_estudiante", "fecha")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "UQ_asistencia_estudiante_fecha"`,
    );
    await queryRunner.query(`
      ALTER TABLE "asistencia"
      ADD COLUMN IF NOT EXISTS "id_materia" integer
    `);
    await queryRunner.query(`
      ALTER TABLE "asistencia" ADD CONSTRAINT "FK_asistencia_materia"
      FOREIGN KEY ("id_materia") REFERENCES "materia"("id_materia")
      ON DELETE RESTRICT ON UPDATE NO ACTION
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "UQ_asistencia_estudiante_fecha_materia"
      ON "asistencia" ("id_usuario_estudiante", "fecha", COALESCE("id_materia", -1))
    `);
  }
}
