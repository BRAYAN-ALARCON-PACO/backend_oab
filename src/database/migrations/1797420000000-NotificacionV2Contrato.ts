import { MigrationInterface, QueryRunner } from 'typeorm';

export class NotificacionV2Contrato1797420000000 implements MigrationInterface {
  name = 'NotificacionV2Contrato1797420000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE "notificacion" SET "es_leida" = true WHERE "es_leida" = false
    `);

    await queryRunner.query(`
      ALTER TABLE "notificacion"
      ALTER COLUMN "fecha" TYPE date
      USING ("fecha"::date)
    `);

    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_notificacion_usuario_leida_fecha"`,
    );

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_notificacion_usuario_leida_id"
      ON "notificacion" ("id_usuario", "es_leida", "id_notificacion" DESC)
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_notificacion_usuario_leida_id"`,
    );
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_notificacion_usuario_leida_fecha"
      ON "notificacion" ("id_usuario", "es_leida", "fecha" DESC)
    `);
    await queryRunner.query(`
      ALTER TABLE "notificacion"
      ALTER COLUMN "fecha" TYPE TIMESTAMP WITH TIME ZONE
      USING ("fecha"::timestamptz)
    `);
  }
}
