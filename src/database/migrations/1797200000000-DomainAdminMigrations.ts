import { MigrationInterface, QueryRunner } from 'typeorm';

export class DomainAdminMigrations1797200000000 implements MigrationInterface {
  name = 'DomainAdminMigrations1797200000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TYPE "public"."inscripcion_estado_enum" AS ENUM('ACTIVA', 'PROMOVIDO', 'REPROBADO', 'RETIRADO', 'EGRESADO', 'TRASLADADO')`,
    );
    await queryRunner.query(`
      ALTER TABLE "inscripcion"
      ALTER COLUMN "estado" DROP DEFAULT
    `);
    await queryRunner.query(`
      ALTER TABLE "inscripcion"
      ALTER COLUMN "estado" TYPE "inscripcion_estado_enum"
      USING (
        CASE WHEN "estado" = true THEN 'ACTIVA'::inscripcion_estado_enum
        ELSE 'RETIRADO'::inscripcion_estado_enum END
      )
    `);
    await queryRunner.query(
      `ALTER TABLE "inscripcion" ALTER COLUMN "estado" SET DEFAULT 'ACTIVA'`,
    );

    await queryRunner.query(
      `ALTER TABLE "asistencia" ADD COLUMN IF NOT EXISTS "id_materia" integer`,
    );
    await queryRunner.query(`
      ALTER TABLE "asistencia" ADD CONSTRAINT "FK_asistencia_materia"
      FOREIGN KEY ("id_materia") REFERENCES "materia"("id_materia")
      ON DELETE RESTRICT ON UPDATE NO ACTION
    `);
    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "UQ_asistencia_estudiante_fecha_materia"
      ON "asistencia" ("id_usuario_estudiante", "fecha", COALESCE("id_materia", -1))
    `);

    for (const tabla of ['nivel', 'grado', 'paralelo', 'materia']) {
      await queryRunner.query(
        `ALTER TABLE "${tabla}" ADD COLUMN IF NOT EXISTS "activo" boolean NOT NULL DEFAULT true`,
      );
    }

    await queryRunner.query(
      `ALTER TABLE "permiso" ADD COLUMN IF NOT EXISTS "motivo_rechazo" text`,
    );
    await queryRunner.query(
      `ALTER TABLE "permiso" ADD COLUMN IF NOT EXISTS "fecha_resolucion" date`,
    );

    await queryRunner.query(
      `ALTER TABLE "anuncio" ADD COLUMN IF NOT EXISTS "activo" boolean NOT NULL DEFAULT true`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "anuncio" DROP COLUMN IF EXISTS "activo"`,
    );
    await queryRunner.query(
      `ALTER TABLE "permiso" DROP COLUMN IF EXISTS "fecha_resolucion"`,
    );
    await queryRunner.query(
      `ALTER TABLE "permiso" DROP COLUMN IF EXISTS "motivo_rechazo"`,
    );
    for (const tabla of ['materia', 'paralelo', 'grado', 'nivel']) {
      await queryRunner.query(
        `ALTER TABLE "${tabla}" DROP COLUMN IF EXISTS "activo"`,
      );
    }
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
      ALTER TABLE "inscripcion"
      ALTER COLUMN "estado" TYPE boolean
      USING ("estado" = 'ACTIVA')
    `);
    await queryRunner.query(`DROP TYPE "inscripcion_estado_enum"`);
  }
}
