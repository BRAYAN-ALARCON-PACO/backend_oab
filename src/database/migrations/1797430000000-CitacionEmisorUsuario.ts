import { MigrationInterface, QueryRunner } from 'typeorm';

export class CitacionEmisorUsuario1797430000000 implements MigrationInterface {
  name = 'CitacionEmisorUsuario1797430000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "citacion"
      RENAME COLUMN "id_usuario_docente" TO "id_usuario_emisor"
    `);
    await queryRunner.query(`
      ALTER TABLE "citacion"
      DROP CONSTRAINT IF EXISTS "FK_citacion_docente"
    `);
    await queryRunner.query(`
      ALTER TABLE "citacion"
      DROP CONSTRAINT IF EXISTS "FK_8c8b5e2f3a1b0c9d8e7f6a5b4c3d"
    `);
    await queryRunner.query(`
      DO $$
      DECLARE r RECORD;
      BEGIN
        FOR r IN (
          SELECT conname FROM pg_constraint
          WHERE conrelid = 'citacion'::regclass
            AND contype = 'f'
            AND pg_get_constraintdef(oid) LIKE '%id_usuario_emisor%'
        ) LOOP
          EXECUTE format('ALTER TABLE citacion DROP CONSTRAINT %I', r.conname);
        END LOOP;
      END $$
    `);
    await queryRunner.query(`
      ALTER TABLE "citacion"
      ADD CONSTRAINT "FK_citacion_usuario_emisor"
      FOREIGN KEY ("id_usuario_emisor") REFERENCES "usuario"("id_usuario")
      ON DELETE RESTRICT ON UPDATE NO ACTION
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "citacion"
      DROP CONSTRAINT IF EXISTS "FK_citacion_usuario_emisor"
    `);
    await queryRunner.query(`
      ALTER TABLE "citacion"
      RENAME COLUMN "id_usuario_emisor" TO "id_usuario_docente"
    `);
    await queryRunner.query(`
      ALTER TABLE "citacion"
      ADD CONSTRAINT "FK_citacion_docente"
      FOREIGN KEY ("id_usuario_docente") REFERENCES "docente"("id_usuario_docente")
      ON DELETE RESTRICT ON UPDATE NO ACTION
    `);
  }
}
