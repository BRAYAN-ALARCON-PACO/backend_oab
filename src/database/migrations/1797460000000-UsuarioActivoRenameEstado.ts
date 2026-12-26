import { MigrationInterface, QueryRunner } from 'typeorm';

export class UsuarioActivoRenameEstado1797460000000 implements MigrationInterface {
  name = 'UsuarioActivoRenameEstado1797460000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "usuario" RENAME COLUMN "activo" TO "estado"
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "usuario" RENAME COLUMN "estado" TO "activo"
    `);
  }
}
