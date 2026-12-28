import { MigrationInterface, QueryRunner } from 'typeorm';

export class InformeVocacionalPsicologo1797500000000
  implements MigrationInterface
{
  name = 'InformeVocacionalPsicologo1797500000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "informe_vocacional"
      DROP CONSTRAINT IF EXISTS "FK_7ed6f9240d85e7b84ed86d3e557"
    `);
    await queryRunner.query(`
      ALTER TABLE "informe_vocacional"
      RENAME COLUMN "id_usuario_administrador" TO "id_usuario_psicologo"
    `);
    await queryRunner.query(`
      ALTER TABLE "informe_vocacional"
      ADD CONSTRAINT "FK_informe_vocacional_psicologo"
      FOREIGN KEY ("id_usuario_psicologo") REFERENCES "psicologo"("id_usuario_psicologo")
      ON DELETE RESTRICT ON UPDATE NO ACTION
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "informe_vocacional"
      DROP CONSTRAINT IF EXISTS "FK_informe_vocacional_psicologo"
    `);
    await queryRunner.query(`
      ALTER TABLE "informe_vocacional"
      RENAME COLUMN "id_usuario_psicologo" TO "id_usuario_administrador"
    `);
    await queryRunner.query(`
      ALTER TABLE "informe_vocacional"
      ADD CONSTRAINT "FK_7ed6f9240d85e7b84ed86d3e557"
      FOREIGN KEY ("id_usuario_administrador") REFERENCES "administrador"("id_usuario_administrador")
      ON DELETE RESTRICT ON UPDATE NO ACTION
    `);
  }
}