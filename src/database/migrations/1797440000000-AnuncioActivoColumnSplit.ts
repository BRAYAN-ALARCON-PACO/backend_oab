import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Separa el DROP de anuncio.activo (antes embebido en 179741) para un down reversible.
 * Si la columna ya fue eliminada por 179741, este up es idempotente.
 */
export class AnuncioActivoColumnSplit1797440000000 implements MigrationInterface {
  name = 'AnuncioActivoColumnSplit1797440000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "anuncio" DROP COLUMN IF EXISTS "activo"
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "anuncio"
      ADD COLUMN IF NOT EXISTS "activo" boolean NOT NULL DEFAULT true
    `);
  }
}
