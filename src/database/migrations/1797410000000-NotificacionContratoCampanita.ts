import { MigrationInterface, QueryRunner } from 'typeorm';

export class NotificacionContratoCampanita1797410000000
  implements MigrationInterface
{
  name = 'NotificacionContratoCampanita1797410000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "notificacion"
      ADD COLUMN IF NOT EXISTS "es_leida" boolean NOT NULL DEFAULT false
    `);
    await queryRunner.query(`
      ALTER TABLE "notificacion"
      ADD COLUMN IF NOT EXISTS "id_referencia" integer
    `);
    await queryRunner.query(`
      ALTER TABLE "notificacion"
      ALTER COLUMN "titulo" TYPE character varying(150)
    `);
    await queryRunner.query(`
      ALTER TABLE "notificacion"
      ALTER COLUMN "tipo" TYPE character varying(30)
    `);
    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "IDX_notificacion_usuario_leida_fecha"
      ON "notificacion" ("id_usuario", "es_leida", "fecha" DESC)
    `);
    await queryRunner.query(`
      ALTER TABLE "anuncio" DROP COLUMN IF EXISTS "activo"
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "IDX_notificacion_usuario_leida_fecha"`,
    );
    await queryRunner.query(
      `ALTER TABLE "notificacion" DROP COLUMN IF EXISTS "id_referencia"`,
    );
    await queryRunner.query(
      `ALTER TABLE "notificacion" DROP COLUMN IF EXISTS "es_leida"`,
    );
  }
}