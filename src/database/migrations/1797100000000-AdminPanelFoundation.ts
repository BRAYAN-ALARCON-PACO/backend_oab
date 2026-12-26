import { MigrationInterface, QueryRunner } from 'typeorm';

export class AdminPanelFoundation1797100000000 implements MigrationInterface {
  name = 'AdminPanelFoundation1797100000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "usuario" ADD COLUMN IF NOT EXISTS "activo" boolean NOT NULL DEFAULT true`,
    );

    await queryRunner.query(
      `CREATE TYPE "public"."administrador_cargo_enum" AS ENUM('DIRECCION', 'SECRETARIA', 'PSICOLOGO')`,
    );

    await queryRunner.query(`
      ALTER TABLE "administrador"
      ALTER COLUMN "cargo" TYPE "administrador_cargo_enum"
      USING (
        CASE
          WHEN lower("cargo") LIKE '%psicolog%' THEN 'PSICOLOGO'::administrador_cargo_enum
          WHEN lower("cargo") LIKE '%secretar%' THEN 'SECRETARIA'::administrador_cargo_enum
          ELSE 'DIRECCION'::administrador_cargo_enum
        END
      )
    `);

    await queryRunner.query(
      `ALTER TABLE "log_actividad" ADD COLUMN IF NOT EXISTS "entidad" character varying(80)`,
    );
    await queryRunner.query(
      `ALTER TABLE "log_actividad" ADD COLUMN IF NOT EXISTS "id_entidad" integer`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_log_actividad_fecha" ON "log_actividad" ("fecha")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_log_actividad_fecha"`);
    await queryRunner.query(
      `ALTER TABLE "log_actividad" DROP COLUMN IF EXISTS "id_entidad"`,
    );
    await queryRunner.query(
      `ALTER TABLE "log_actividad" DROP COLUMN IF EXISTS "entidad"`,
    );
    await queryRunner.query(`
      ALTER TABLE "administrador"
      ALTER COLUMN "cargo" TYPE character varying(150)
      USING "cargo"::text
    `);
    await queryRunner.query(`DROP TYPE "administrador_cargo_enum"`);
    await queryRunner.query(
      `ALTER TABLE "usuario" DROP COLUMN IF EXISTS "activo"`,
    );
  }
}
