import { MigrationInterface, QueryRunner } from 'typeorm';

export class ConsejoSchema1796851111200 implements MigrationInterface {
  name = 'ConsejoSchema1796851111200';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "consejo_reporte" ("id_consejo_reporte" SERIAL NOT NULL, "fecha_generacion" date NOT NULL, "gestion" smallint NOT NULL, "visible_docentes" boolean NOT NULL DEFAULT true, "id_trimestre" integer NOT NULL, "id_usuario_administrador" integer NOT NULL, "oculto_at" TIMESTAMP WITH TIME ZONE, CONSTRAINT "PK_consejo_reporte" PRIMARY KEY ("id_consejo_reporte"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "consejo_detalle" ("id_consejo_detalle" SERIAL NOT NULL, "id_consejo_reporte" integer NOT NULL, "id_inscripcion" integer NOT NULL, "id_materia" integer NOT NULL, "promedio_materia" numeric(6,2) NOT NULL, "id_usuario_docente" integer NOT NULL, CONSTRAINT "PK_consejo_detalle" PRIMARY KEY ("id_consejo_detalle"))`,
    );
    await queryRunner.query(
      `ALTER TABLE "consejo_reporte" ADD CONSTRAINT "FK_consejo_reporte_trimestre" FOREIGN KEY ("id_trimestre") REFERENCES "trimestre"("id_trimestre") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "consejo_reporte" ADD CONSTRAINT "FK_consejo_reporte_admin" FOREIGN KEY ("id_usuario_administrador") REFERENCES "administrador"("id_usuario_administrador") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "consejo_detalle" ADD CONSTRAINT "FK_consejo_detalle_reporte" FOREIGN KEY ("id_consejo_reporte") REFERENCES "consejo_reporte"("id_consejo_reporte") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "consejo_detalle" ADD CONSTRAINT "FK_consejo_detalle_inscripcion" FOREIGN KEY ("id_inscripcion") REFERENCES "inscripcion"("id_inscripcion") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "consejo_detalle" ADD CONSTRAINT "FK_consejo_detalle_materia" FOREIGN KEY ("id_materia") REFERENCES "materia"("id_materia") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "consejo_detalle" ADD CONSTRAINT "FK_consejo_detalle_docente" FOREIGN KEY ("id_usuario_docente") REFERENCES "docente"("id_usuario_docente") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "consejo_detalle" DROP CONSTRAINT "FK_consejo_detalle_docente"`,
    );
    await queryRunner.query(
      `ALTER TABLE "consejo_detalle" DROP CONSTRAINT "FK_consejo_detalle_materia"`,
    );
    await queryRunner.query(
      `ALTER TABLE "consejo_detalle" DROP CONSTRAINT "FK_consejo_detalle_inscripcion"`,
    );
    await queryRunner.query(
      `ALTER TABLE "consejo_detalle" DROP CONSTRAINT "FK_consejo_detalle_reporte"`,
    );
    await queryRunner.query(
      `ALTER TABLE "consejo_reporte" DROP CONSTRAINT "FK_consejo_reporte_admin"`,
    );
    await queryRunner.query(
      `ALTER TABLE "consejo_reporte" DROP CONSTRAINT "FK_consejo_reporte_trimestre"`,
    );
    await queryRunner.query(`DROP TABLE "consejo_detalle"`);
    await queryRunner.query(`DROP TABLE "consejo_reporte"`);
  }
}
