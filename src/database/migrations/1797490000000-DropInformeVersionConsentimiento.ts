import { MigrationInterface, QueryRunner } from 'typeorm';

/**
 * Tablas informe_version y consentimiento sin uso en la aplicación.
 */
export class DropInformeVersionConsentimiento1797490000000
  implements MigrationInterface
{
  name = 'DropInformeVersionConsentimiento1797490000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "informe_version"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "consentimiento"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "informe_version" (
        "id_informe_version" SERIAL NOT NULL,
        "id_informe" integer NOT NULL,
        "contenido" text NOT NULL,
        "origen" character varying(12) NOT NULL,
        "fecha" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "id_usuario" integer,
        CONSTRAINT "PK_informe_version" PRIMARY KEY ("id_informe_version"),
        CONSTRAINT "FK_informe_version_informe" FOREIGN KEY ("id_informe")
          REFERENCES "informe_vocacional"("id_informe") ON DELETE CASCADE
      )
    `);
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "consentimiento" (
        "id_consentimiento" SERIAL NOT NULL,
        "id_usuario_estudiante" integer NOT NULL,
        "id_usuario_tutor" integer,
        "tipo" character varying(40) NOT NULL,
        "fecha" date NOT NULL,
        "vigente" boolean NOT NULL DEFAULT true,
        CONSTRAINT "PK_consentimiento" PRIMARY KEY ("id_consentimiento")
      )
    `);
  }
}