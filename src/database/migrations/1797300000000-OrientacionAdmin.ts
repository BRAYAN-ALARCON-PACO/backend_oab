import { MigrationInterface, QueryRunner } from 'typeorm';

export class OrientacionAdmin1797300000000 implements MigrationInterface {
  name = 'OrientacionAdmin1797300000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "informe_vocacional" ADD COLUMN IF NOT EXISTS "fecha_aprobacion" date`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "informe_vocacional" DROP COLUMN IF EXISTS "fecha_aprobacion"`,
    );
  }
}
