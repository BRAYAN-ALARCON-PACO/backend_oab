import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1796851111199 implements MigrationInterface {
  name = 'InitialSchema1796851111199';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "notificacion" ("id_notificacion" SERIAL NOT NULL, "tipo" character varying(20) NOT NULL, "titulo" character varying(200) NOT NULL, "fecha" date NOT NULL, "mensaje" text NOT NULL, "id_usuario" integer NOT NULL, CONSTRAINT "PK_0507024ebedc74c92c8b0d60922" PRIMARY KEY ("id_notificacion"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "rol" ("id_rol" SERIAL NOT NULL, "nombre" character varying(50) NOT NULL, "activo" boolean NOT NULL DEFAULT true, "descripcion" text, "fecha_creacion" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_9792c580a992d554ee1621c5b45" UNIQUE ("nombre"), CONSTRAINT "PK_0b42a30072d57ccfad9949218da" PRIMARY KEY ("id_rol"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "alerta" ("id_alerta" SERIAL NOT NULL, "nivel" smallint NOT NULL, "fecha" date NOT NULL, "estado" boolean NOT NULL DEFAULT true, "motivo" text NOT NULL, "id_inscripcion" integer NOT NULL, CONSTRAINT "PK_f84ba00a53031b3f1e29b601b24" PRIMARY KEY ("id_alerta"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "citacion" ("id_citacion" SERIAL NOT NULL, "objetivo" text NOT NULL, "motivo" text NOT NULL, "fecha_emision" date NOT NULL, "fecha_cita" date NOT NULL, "estado" character varying(12) NOT NULL DEFAULT 'PROGRAMADA', "id_inscripcion" integer NOT NULL, "id_usuario_docente" integer NOT NULL, CONSTRAINT "PK_dcb0be4cf45f698a7de051c2c15" PRIMARY KEY ("id_citacion"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "supervisa" ("id_usuario_estudiante" integer NOT NULL, "id_usuario_tutor" integer NOT NULL, "parentesco" character varying(80) NOT NULL, "es_principal" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_b8a9b93c6883faf6e87215c54f7" PRIMARY KEY ("id_usuario_estudiante", "id_usuario_tutor"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "tutor" ("id_usuario_tutor" integer NOT NULL, "telefono" character varying(30) NOT NULL, "direccion" character varying(255) NOT NULL, "contacto_adicional" character varying(255), CONSTRAINT "PK_840d14c629bb0edd16aaf38bd38" PRIMARY KEY ("id_usuario_tutor"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "permiso" ("id_permiso" SERIAL NOT NULL, "motivo" text NOT NULL, "url_evidencia" character varying(2048) NOT NULL, "fecha_inicio" date NOT NULL, "fecha_fin" date NOT NULL, "estado" character varying(12) NOT NULL DEFAULT 'PENDIENTE', "id_usuario_tutor" integer NOT NULL, "id_usuario_administrador" integer, CONSTRAINT "PK_80aab004cebf98f1688b787eb7c" PRIMARY KEY ("id_permiso"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "asistencia" ("id_asistencia" SERIAL NOT NULL, "fecha" date NOT NULL, "estado" character varying(12) NOT NULL, "id_usuario_estudiante" integer NOT NULL, "id_permiso" integer, CONSTRAINT "PK_99b213bc5bc7583a4c03049d8df" PRIMARY KEY ("id_asistencia"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "observacion" ("id_observacion" SERIAL NOT NULL, "descripcion" text NOT NULL, "motivo" text NOT NULL, "tipo" character varying(16) NOT NULL, "fecha" date NOT NULL, "id_usuario_estudiante" integer NOT NULL, "id_usuario_docente" integer NOT NULL, "id_materia" integer NOT NULL, CONSTRAINT "PK_5b33c971f9f01413747e3eca515" PRIMARY KEY ("id_observacion"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "informe_vocacional" ("id_informe" SERIAL NOT NULL, "fecha" date NOT NULL, "estado" character varying(12) NOT NULL DEFAULT 'EN_REVISION', "resultados" text NOT NULL, "contenido" text NOT NULL, "url_pdf" character varying(2048), "id_usuario_estudiante" integer NOT NULL, "id_usuario_administrador" integer, CONSTRAINT "PK_b700d86243883b8b5de515bd516" PRIMARY KEY ("id_informe"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "apoya" ("id_dimension_hexaco" integer NOT NULL, "id_dimension_riasec" integer NOT NULL, "peso" smallint NOT NULL, CONSTRAINT "PK_768815bbde27a0e994ccf000e1c" PRIMARY KEY ("id_dimension_hexaco", "id_dimension_riasec"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "carrera" ("id_carrera" SERIAL NOT NULL, "nombre" character varying(150) NOT NULL, "descripcion" text, CONSTRAINT "PK_f84be58089e21966916dac33cf8" PRIMARY KEY ("id_carrera"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "asocia" ("id_dimension" integer NOT NULL, "id_carrera" integer NOT NULL, "peso" smallint NOT NULL, CONSTRAINT "PK_25ee3ba0d0a515991230a0fa783" PRIMARY KEY ("id_dimension", "id_carrera"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "otorga" ("id_dimension" integer NOT NULL, "id_materia" integer NOT NULL, "peso" smallint NOT NULL, CONSTRAINT "PK_06a994325128a9854bbd5f63b2f" PRIMARY KEY ("id_dimension", "id_materia"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "test" ("id_test" SERIAL NOT NULL, "nombre" character varying(150) NOT NULL, "tipo" character varying(50) NOT NULL, "descripcion" text, CONSTRAINT "PK_409d110cf448922ca4764b92ec3" PRIMARY KEY ("id_test"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "dimension" ("id_dimension" SERIAL NOT NULL, "descripcion" text, "codigo" character varying(30) NOT NULL, "nombre" character varying(150) NOT NULL, "id_test" integer NOT NULL, CONSTRAINT "uq_dimension_test_codigo" UNIQUE ("id_test", "codigo"), CONSTRAINT "PK_1bd32b5a5e918794893fecc10cd" PRIMARY KEY ("id_dimension"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "pregunta" ("id_pregunta" SERIAL NOT NULL, "enunciado" text NOT NULL, "es_invertida" boolean NOT NULL DEFAULT false, "orden" smallint NOT NULL, "activa" boolean NOT NULL DEFAULT true, "id_dimension" integer NOT NULL, CONSTRAINT "uq_pregunta_dimension_orden" UNIQUE ("id_dimension", "orden"), CONSTRAINT "PK_e13214907b205150b05b0102c48" PRIMARY KEY ("id_pregunta"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "respuesta" ("id_respuesta" SERIAL NOT NULL, "valor" smallint NOT NULL, "fecha" date NOT NULL, "texto" text, "id_pregunta" integer NOT NULL, "id_usuario_estudiante" integer NOT NULL, CONSTRAINT "uq_respuesta_pregunta_estudiante" UNIQUE ("id_pregunta", "id_usuario_estudiante"), CONSTRAINT "PK_2a96cde6625fc98189f5fdda9e9" PRIMARY KEY ("id_respuesta"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "estudiante" ("id_usuario_estudiante" integer NOT NULL, "fec_naci" date NOT NULL, "direccion" character varying(255) NOT NULL, "rude" character varying(20) NOT NULL, CONSTRAINT "UQ_b1aa356aa6dafad37da0d34d15e" UNIQUE ("rude"), CONSTRAINT "PK_952d605578c5cbd56eabb08c8c5" PRIMARY KEY ("id_usuario_estudiante"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "inscripcion" ("id_inscripcion" SERIAL NOT NULL, "fecha" date NOT NULL, "estado" boolean NOT NULL DEFAULT true, "id_usuario_estudiante" integer NOT NULL, "id_grado" integer NOT NULL, "id_paralelo" integer NOT NULL, CONSTRAINT "PK_27cec7c0c8485660d420f70e795" PRIMARY KEY ("id_inscripcion"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "evaluacion" ("id_evaluacion" SERIAL NOT NULL, "nota" numeric(6,2) NOT NULL, "id_inscripcion" integer NOT NULL, "id_actividad" integer NOT NULL, CONSTRAINT "uq_evaluacion_inscripcion_actividad" UNIQUE ("id_inscripcion", "id_actividad"), CONSTRAINT "PK_d64f1e546465371c25fa416d62c" PRIMARY KEY ("id_evaluacion"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "trimestre" ("id_trimestre" SERIAL NOT NULL, "fecha_ini" date NOT NULL, "fecha_fin" date NOT NULL, "estado" boolean NOT NULL DEFAULT false, "observacion" text, "numero" smallint NOT NULL, CONSTRAINT "PK_2b730a7d3f051fe3b380572791a" PRIMARY KEY ("id_trimestre"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "categoria" ("id_categoria" SERIAL NOT NULL, "nombre" character varying(100) NOT NULL, "puntaje_max" numeric(6,2) NOT NULL, "descripcion" text, "fecha" date NOT NULL, CONSTRAINT "PK_950063d23664f5aaec4dcada4d4" PRIMARY KEY ("id_categoria"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "actividad" ("id_actividad" SERIAL NOT NULL, "descripcion" text NOT NULL, "prioridad" character varying(10) NOT NULL, "puntaje_max" numeric(6,2) NOT NULL, "peso_porcentaje" numeric(5,2) NOT NULL, "fecha" date NOT NULL, "id_materia" integer NOT NULL, "id_usuario_docente" integer NOT NULL, "id_trimestre" integer NOT NULL, "id_categoria" integer NOT NULL, "id_grado" integer NOT NULL, "id_paralelo" integer NOT NULL, CONSTRAINT "PK_eaebfa80606d94d800bb093aab0" PRIMARY KEY ("id_actividad"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "comunicado" ("id_comunicado" SERIAL NOT NULL, "titulo" character varying(200) NOT NULL, "fecha_evento" date NOT NULL, "hora_evento" TIME NOT NULL, "descripcion" text NOT NULL, "id_usuario_docente" integer NOT NULL, "id_materia" integer NOT NULL, "id_grado" integer NOT NULL, "id_paralelo" integer NOT NULL, CONSTRAINT "PK_8d3acd3b0bf65ffd4dd31bb5d68" PRIMARY KEY ("id_comunicado"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "materia" ("id_materia" SERIAL NOT NULL, "nombre" character varying(100) NOT NULL, "descripcion" text, "carga_horaria" smallint NOT NULL, CONSTRAINT "PK_697ac9fc6d88c351b207aad1420" PRIMARY KEY ("id_materia"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "dia" ("id_dia" SERIAL NOT NULL, "nombre" character varying(30) NOT NULL, CONSTRAINT "UQ_724015d6e6e6ea5ecf2f2b46689" UNIQUE ("nombre"), CONSTRAINT "PK_ec97b6643d55c7202caf3689c69" PRIMARY KEY ("id_dia"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "dicta" ("id_grado" integer NOT NULL, "id_paralelo" integer NOT NULL, "id_usuario_docente" integer NOT NULL, "id_materia" integer NOT NULL, "id_dia" integer NOT NULL, "fecha" date NOT NULL, "hora_ini" TIME NOT NULL, "hora_fin" TIME NOT NULL, CONSTRAINT "PK_84ab46ab85f4b94595c03d0d2dd" PRIMARY KEY ("id_grado", "id_paralelo", "id_usuario_docente", "id_materia", "id_dia", "fecha", "hora_ini", "hora_fin"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "docente" ("id_usuario_docente" integer NOT NULL, "titulo" character varying(150) NOT NULL, "especialidad" character varying(150) NOT NULL, CONSTRAINT "PK_f820605d298c8ff3b2936f77460" PRIMARY KEY ("id_usuario_docente"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "asesora" ("id_usuario_docente" integer NOT NULL, "id_grado" integer NOT NULL, "id_paralelo" integer NOT NULL, "fecha" date NOT NULL, CONSTRAINT "PK_f259f76030e9347c9de3f795718" PRIMARY KEY ("id_usuario_docente", "id_grado", "id_paralelo", "fecha"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "paralelo" ("id_grado" integer NOT NULL, "id_paralelo" integer NOT NULL, "nombre" character varying(50) NOT NULL, "descripcion" text, CONSTRAINT "PK_2f53c8d5ef363aa9f1eb9abd850" PRIMARY KEY ("id_grado", "id_paralelo"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "grado" ("id_grado" SERIAL NOT NULL, "nombre" character varying(100) NOT NULL, "descripcion" text, "numero" smallint NOT NULL, "id_nivel" integer NOT NULL, CONSTRAINT "PK_d9950f8f400ea7b6e503ce9f552" PRIMARY KEY ("id_grado"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "nivel" ("id_nivel" SERIAL NOT NULL, "nombre" character varying(100) NOT NULL, "turno" character varying(10) NOT NULL, "autoridad" character varying(150) NOT NULL, "id_usuario_administrador" integer NOT NULL, CONSTRAINT "PK_3dd6e76ae2e9ff8614ce1d934ba" PRIMARY KEY ("id_nivel"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "anuncio" ("id_anuncio" SERIAL NOT NULL, "fecha" date NOT NULL, "titulo" character varying(200) NOT NULL, "hora" TIME NOT NULL, "descripcion" text NOT NULL, "url_imagen" character varying(2048), "id_usuario_administrador" integer NOT NULL, "id_nivel" integer NOT NULL, CONSTRAINT "PK_77298513460758b2dd1fa1edb23" PRIMARY KEY ("id_anuncio"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "administrador" ("id_usuario_administrador" integer NOT NULL, "cargo" character varying(150) NOT NULL, "descripcion" text, CONSTRAINT "PK_510de5b0f321f8c97db8617b681" PRIMARY KEY ("id_usuario_administrador"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "usuario" ("id_usuario" SERIAL NOT NULL, "nombre" character varying(100) NOT NULL, "paterno" character varying(100) NOT NULL, "materno" character varying(100), "username" character varying(50) NOT NULL, "password" character varying(255) NOT NULL, "ci" character varying(20) NOT NULL, "cambio_pswd" boolean NOT NULL DEFAULT true, "id_rol" integer NOT NULL, CONSTRAINT "UQ_6ccff37176a6978449a99c82e10" UNIQUE ("username"), CONSTRAINT "UQ_c3a80ba7d58407d5e61a6c0eaad" UNIQUE ("ci"), CONSTRAINT "PK_dd52716c2652e0e23c15530c695" PRIMARY KEY ("id_usuario"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "log_actividad" ("id_log_actividad" SERIAL NOT NULL, "accion" character varying(50) NOT NULL, "detalle" text, "fecha" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "id_usuario" integer NOT NULL, CONSTRAINT "PK_e802a2b537dff5a75f3cff77481" PRIMARY KEY ("id_log_actividad"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_log_actividad_usuario" ON "log_actividad" ("id_usuario") `,
    );
    await queryRunner.query(
      `ALTER TABLE "notificacion" ADD CONSTRAINT "FK_4fcdca2522991d21d8043089a48" FOREIGN KEY ("id_usuario") REFERENCES "usuario"("id_usuario") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "alerta" ADD CONSTRAINT "FK_cccce215d300ed6f12dee5a8f7b" FOREIGN KEY ("id_inscripcion") REFERENCES "inscripcion"("id_inscripcion") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "citacion" ADD CONSTRAINT "FK_e79dc5ecb4d77eee24217a4d4ab" FOREIGN KEY ("id_inscripcion") REFERENCES "inscripcion"("id_inscripcion") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "citacion" ADD CONSTRAINT "FK_14ea35c6ebbd4fb228a4a10559a" FOREIGN KEY ("id_usuario_docente") REFERENCES "docente"("id_usuario_docente") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "supervisa" ADD CONSTRAINT "FK_ae29b97b8f949dd50280e3fc0d3" FOREIGN KEY ("id_usuario_estudiante") REFERENCES "estudiante"("id_usuario_estudiante") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "supervisa" ADD CONSTRAINT "FK_bb13f488aa4c0dda858e848a5c3" FOREIGN KEY ("id_usuario_tutor") REFERENCES "tutor"("id_usuario_tutor") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "tutor" ADD CONSTRAINT "FK_840d14c629bb0edd16aaf38bd38" FOREIGN KEY ("id_usuario_tutor") REFERENCES "usuario"("id_usuario") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "permiso" ADD CONSTRAINT "FK_b36b47f2ce01fa191a5256981dd" FOREIGN KEY ("id_usuario_tutor") REFERENCES "tutor"("id_usuario_tutor") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "permiso" ADD CONSTRAINT "FK_8a40b80b33c1c78695954c3d10a" FOREIGN KEY ("id_usuario_administrador") REFERENCES "administrador"("id_usuario_administrador") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "asistencia" ADD CONSTRAINT "FK_ec4dbe0fc65a4c4e11a2027a5aa" FOREIGN KEY ("id_usuario_estudiante") REFERENCES "estudiante"("id_usuario_estudiante") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "asistencia" ADD CONSTRAINT "FK_58a0f2fd419a67539123bafb61a" FOREIGN KEY ("id_permiso") REFERENCES "permiso"("id_permiso") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "observacion" ADD CONSTRAINT "FK_4510ae433a1483d546ea647e56b" FOREIGN KEY ("id_usuario_estudiante") REFERENCES "estudiante"("id_usuario_estudiante") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "observacion" ADD CONSTRAINT "FK_1b57af3ba0ad70cdc722cfad15d" FOREIGN KEY ("id_usuario_docente") REFERENCES "docente"("id_usuario_docente") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "observacion" ADD CONSTRAINT "FK_58a56f3d724b8e96fb2fdf77041" FOREIGN KEY ("id_materia") REFERENCES "materia"("id_materia") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "informe_vocacional" ADD CONSTRAINT "FK_a2b08bfd84ec23676198cd79f71" FOREIGN KEY ("id_usuario_estudiante") REFERENCES "estudiante"("id_usuario_estudiante") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "informe_vocacional" ADD CONSTRAINT "FK_7ed6f9240d85e7b84ed86d3e557" FOREIGN KEY ("id_usuario_administrador") REFERENCES "administrador"("id_usuario_administrador") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "apoya" ADD CONSTRAINT "FK_f5b3d66ad06eaba36b38da0729d" FOREIGN KEY ("id_dimension_hexaco") REFERENCES "dimension"("id_dimension") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "apoya" ADD CONSTRAINT "FK_c20a9bea03252554e779c755ff1" FOREIGN KEY ("id_dimension_riasec") REFERENCES "dimension"("id_dimension") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "asocia" ADD CONSTRAINT "FK_b7e909e58be4710c5ca6da3f748" FOREIGN KEY ("id_dimension") REFERENCES "dimension"("id_dimension") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "asocia" ADD CONSTRAINT "FK_fe55f8a08f9844b0a016715804f" FOREIGN KEY ("id_carrera") REFERENCES "carrera"("id_carrera") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "otorga" ADD CONSTRAINT "FK_6155a5dcf900ed300e2cff3c83a" FOREIGN KEY ("id_dimension") REFERENCES "dimension"("id_dimension") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "otorga" ADD CONSTRAINT "FK_20f8bd9be594d7478018a776916" FOREIGN KEY ("id_materia") REFERENCES "materia"("id_materia") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "dimension" ADD CONSTRAINT "FK_aff23683bea93bbc26bd36765c2" FOREIGN KEY ("id_test") REFERENCES "test"("id_test") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "pregunta" ADD CONSTRAINT "FK_913f3cb3d6a15cdbf8e291c3b16" FOREIGN KEY ("id_dimension") REFERENCES "dimension"("id_dimension") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "respuesta" ADD CONSTRAINT "FK_e3fc44da718bacbd8da792c7d7f" FOREIGN KEY ("id_pregunta") REFERENCES "pregunta"("id_pregunta") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "respuesta" ADD CONSTRAINT "FK_e825b9e006583d3ce4044c31a54" FOREIGN KEY ("id_usuario_estudiante") REFERENCES "estudiante"("id_usuario_estudiante") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "estudiante" ADD CONSTRAINT "FK_952d605578c5cbd56eabb08c8c5" FOREIGN KEY ("id_usuario_estudiante") REFERENCES "usuario"("id_usuario") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "inscripcion" ADD CONSTRAINT "FK_417acaf6cdc9c2781d5a3b80053" FOREIGN KEY ("id_usuario_estudiante") REFERENCES "estudiante"("id_usuario_estudiante") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "inscripcion" ADD CONSTRAINT "FK_aa24d5f1335aefa930d8e77e88b" FOREIGN KEY ("id_grado", "id_paralelo") REFERENCES "paralelo"("id_grado","id_paralelo") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "evaluacion" ADD CONSTRAINT "FK_e202c3878410c7f256212c9a15a" FOREIGN KEY ("id_inscripcion") REFERENCES "inscripcion"("id_inscripcion") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "evaluacion" ADD CONSTRAINT "FK_13cf232459a54134b9846bad97b" FOREIGN KEY ("id_actividad") REFERENCES "actividad"("id_actividad") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "actividad" ADD CONSTRAINT "FK_c736a12a45000b30fdff0bdae78" FOREIGN KEY ("id_materia") REFERENCES "materia"("id_materia") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "actividad" ADD CONSTRAINT "FK_0fbb5b24353d6245963580f6574" FOREIGN KEY ("id_usuario_docente") REFERENCES "docente"("id_usuario_docente") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "actividad" ADD CONSTRAINT "FK_15e8d74cc0606e3126c40573f13" FOREIGN KEY ("id_trimestre") REFERENCES "trimestre"("id_trimestre") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "actividad" ADD CONSTRAINT "FK_6a3835ee7539790e376df1640b4" FOREIGN KEY ("id_categoria") REFERENCES "categoria"("id_categoria") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "actividad" ADD CONSTRAINT "FK_9f13ae5e13699148fc051f2201b" FOREIGN KEY ("id_grado", "id_paralelo") REFERENCES "paralelo"("id_grado","id_paralelo") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "comunicado" ADD CONSTRAINT "FK_79a16ffe931c6b34f161ac2b714" FOREIGN KEY ("id_usuario_docente") REFERENCES "docente"("id_usuario_docente") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "comunicado" ADD CONSTRAINT "FK_49224e547200d9ba6e780a50509" FOREIGN KEY ("id_materia") REFERENCES "materia"("id_materia") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "comunicado" ADD CONSTRAINT "FK_06a7b7be947872817e3f998348e" FOREIGN KEY ("id_grado", "id_paralelo") REFERENCES "paralelo"("id_grado","id_paralelo") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "dicta" ADD CONSTRAINT "FK_0c83016ef7aacfa47c0e6079abb" FOREIGN KEY ("id_grado", "id_paralelo") REFERENCES "paralelo"("id_grado","id_paralelo") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "dicta" ADD CONSTRAINT "FK_4504fc6d8af2445dcdd341b2fd5" FOREIGN KEY ("id_usuario_docente") REFERENCES "docente"("id_usuario_docente") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "dicta" ADD CONSTRAINT "FK_cc8bfcb25f00d1fbab6b7a9b5d6" FOREIGN KEY ("id_materia") REFERENCES "materia"("id_materia") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "dicta" ADD CONSTRAINT "FK_78375c01e015e1f8a79998f7f09" FOREIGN KEY ("id_dia") REFERENCES "dia"("id_dia") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "docente" ADD CONSTRAINT "FK_f820605d298c8ff3b2936f77460" FOREIGN KEY ("id_usuario_docente") REFERENCES "usuario"("id_usuario") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "asesora" ADD CONSTRAINT "FK_d406d66355a134c064840a1f903" FOREIGN KEY ("id_usuario_docente") REFERENCES "docente"("id_usuario_docente") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "asesora" ADD CONSTRAINT "FK_5900fe387e7248e52780e52d27d" FOREIGN KEY ("id_grado", "id_paralelo") REFERENCES "paralelo"("id_grado","id_paralelo") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "paralelo" ADD CONSTRAINT "FK_19747d05834890722cbd090e915" FOREIGN KEY ("id_grado") REFERENCES "grado"("id_grado") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "grado" ADD CONSTRAINT "FK_ef74740d165f67443ee94189a79" FOREIGN KEY ("id_nivel") REFERENCES "nivel"("id_nivel") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "nivel" ADD CONSTRAINT "FK_123632dc2ea6a89998c7c1514c7" FOREIGN KEY ("id_usuario_administrador") REFERENCES "administrador"("id_usuario_administrador") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "anuncio" ADD CONSTRAINT "FK_b2fd0dfed7f33293f1b68f233f4" FOREIGN KEY ("id_usuario_administrador") REFERENCES "administrador"("id_usuario_administrador") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "anuncio" ADD CONSTRAINT "FK_46e8e6a339264c0935b1288f5cf" FOREIGN KEY ("id_nivel") REFERENCES "nivel"("id_nivel") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "administrador" ADD CONSTRAINT "FK_510de5b0f321f8c97db8617b681" FOREIGN KEY ("id_usuario_administrador") REFERENCES "usuario"("id_usuario") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "usuario" ADD CONSTRAINT "FK_3628e9894c4b014d61a01cb21dd" FOREIGN KEY ("id_rol") REFERENCES "rol"("id_rol") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "log_actividad" ADD CONSTRAINT "FK_bdd5f737f244796627d3fdf8e01" FOREIGN KEY ("id_usuario") REFERENCES "usuario"("id_usuario") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "log_actividad" DROP CONSTRAINT "FK_bdd5f737f244796627d3fdf8e01"`,
    );
    await queryRunner.query(
      `ALTER TABLE "usuario" DROP CONSTRAINT "FK_3628e9894c4b014d61a01cb21dd"`,
    );
    await queryRunner.query(
      `ALTER TABLE "administrador" DROP CONSTRAINT "FK_510de5b0f321f8c97db8617b681"`,
    );
    await queryRunner.query(
      `ALTER TABLE "anuncio" DROP CONSTRAINT "FK_46e8e6a339264c0935b1288f5cf"`,
    );
    await queryRunner.query(
      `ALTER TABLE "anuncio" DROP CONSTRAINT "FK_b2fd0dfed7f33293f1b68f233f4"`,
    );
    await queryRunner.query(
      `ALTER TABLE "nivel" DROP CONSTRAINT "FK_123632dc2ea6a89998c7c1514c7"`,
    );
    await queryRunner.query(
      `ALTER TABLE "grado" DROP CONSTRAINT "FK_ef74740d165f67443ee94189a79"`,
    );
    await queryRunner.query(
      `ALTER TABLE "paralelo" DROP CONSTRAINT "FK_19747d05834890722cbd090e915"`,
    );
    await queryRunner.query(
      `ALTER TABLE "asesora" DROP CONSTRAINT "FK_5900fe387e7248e52780e52d27d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "asesora" DROP CONSTRAINT "FK_d406d66355a134c064840a1f903"`,
    );
    await queryRunner.query(
      `ALTER TABLE "docente" DROP CONSTRAINT "FK_f820605d298c8ff3b2936f77460"`,
    );
    await queryRunner.query(
      `ALTER TABLE "dicta" DROP CONSTRAINT "FK_78375c01e015e1f8a79998f7f09"`,
    );
    await queryRunner.query(
      `ALTER TABLE "dicta" DROP CONSTRAINT "FK_cc8bfcb25f00d1fbab6b7a9b5d6"`,
    );
    await queryRunner.query(
      `ALTER TABLE "dicta" DROP CONSTRAINT "FK_4504fc6d8af2445dcdd341b2fd5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "dicta" DROP CONSTRAINT "FK_0c83016ef7aacfa47c0e6079abb"`,
    );
    await queryRunner.query(
      `ALTER TABLE "comunicado" DROP CONSTRAINT "FK_06a7b7be947872817e3f998348e"`,
    );
    await queryRunner.query(
      `ALTER TABLE "comunicado" DROP CONSTRAINT "FK_49224e547200d9ba6e780a50509"`,
    );
    await queryRunner.query(
      `ALTER TABLE "comunicado" DROP CONSTRAINT "FK_79a16ffe931c6b34f161ac2b714"`,
    );
    await queryRunner.query(
      `ALTER TABLE "actividad" DROP CONSTRAINT "FK_9f13ae5e13699148fc051f2201b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "actividad" DROP CONSTRAINT "FK_6a3835ee7539790e376df1640b4"`,
    );
    await queryRunner.query(
      `ALTER TABLE "actividad" DROP CONSTRAINT "FK_15e8d74cc0606e3126c40573f13"`,
    );
    await queryRunner.query(
      `ALTER TABLE "actividad" DROP CONSTRAINT "FK_0fbb5b24353d6245963580f6574"`,
    );
    await queryRunner.query(
      `ALTER TABLE "actividad" DROP CONSTRAINT "FK_c736a12a45000b30fdff0bdae78"`,
    );
    await queryRunner.query(
      `ALTER TABLE "evaluacion" DROP CONSTRAINT "FK_13cf232459a54134b9846bad97b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "evaluacion" DROP CONSTRAINT "FK_e202c3878410c7f256212c9a15a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "inscripcion" DROP CONSTRAINT "FK_aa24d5f1335aefa930d8e77e88b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "inscripcion" DROP CONSTRAINT "FK_417acaf6cdc9c2781d5a3b80053"`,
    );
    await queryRunner.query(
      `ALTER TABLE "estudiante" DROP CONSTRAINT "FK_952d605578c5cbd56eabb08c8c5"`,
    );
    await queryRunner.query(
      `ALTER TABLE "respuesta" DROP CONSTRAINT "FK_e825b9e006583d3ce4044c31a54"`,
    );
    await queryRunner.query(
      `ALTER TABLE "respuesta" DROP CONSTRAINT "FK_e3fc44da718bacbd8da792c7d7f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "pregunta" DROP CONSTRAINT "FK_913f3cb3d6a15cdbf8e291c3b16"`,
    );
    await queryRunner.query(
      `ALTER TABLE "dimension" DROP CONSTRAINT "FK_aff23683bea93bbc26bd36765c2"`,
    );
    await queryRunner.query(
      `ALTER TABLE "otorga" DROP CONSTRAINT "FK_20f8bd9be594d7478018a776916"`,
    );
    await queryRunner.query(
      `ALTER TABLE "otorga" DROP CONSTRAINT "FK_6155a5dcf900ed300e2cff3c83a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "asocia" DROP CONSTRAINT "FK_fe55f8a08f9844b0a016715804f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "asocia" DROP CONSTRAINT "FK_b7e909e58be4710c5ca6da3f748"`,
    );
    await queryRunner.query(
      `ALTER TABLE "apoya" DROP CONSTRAINT "FK_c20a9bea03252554e779c755ff1"`,
    );
    await queryRunner.query(
      `ALTER TABLE "apoya" DROP CONSTRAINT "FK_f5b3d66ad06eaba36b38da0729d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "informe_vocacional" DROP CONSTRAINT "FK_7ed6f9240d85e7b84ed86d3e557"`,
    );
    await queryRunner.query(
      `ALTER TABLE "informe_vocacional" DROP CONSTRAINT "FK_a2b08bfd84ec23676198cd79f71"`,
    );
    await queryRunner.query(
      `ALTER TABLE "observacion" DROP CONSTRAINT "FK_58a56f3d724b8e96fb2fdf77041"`,
    );
    await queryRunner.query(
      `ALTER TABLE "observacion" DROP CONSTRAINT "FK_1b57af3ba0ad70cdc722cfad15d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "observacion" DROP CONSTRAINT "FK_4510ae433a1483d546ea647e56b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "asistencia" DROP CONSTRAINT "FK_58a0f2fd419a67539123bafb61a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "asistencia" DROP CONSTRAINT "FK_ec4dbe0fc65a4c4e11a2027a5aa"`,
    );
    await queryRunner.query(
      `ALTER TABLE "permiso" DROP CONSTRAINT "FK_8a40b80b33c1c78695954c3d10a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "permiso" DROP CONSTRAINT "FK_b36b47f2ce01fa191a5256981dd"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tutor" DROP CONSTRAINT "FK_840d14c629bb0edd16aaf38bd38"`,
    );
    await queryRunner.query(
      `ALTER TABLE "supervisa" DROP CONSTRAINT "FK_bb13f488aa4c0dda858e848a5c3"`,
    );
    await queryRunner.query(
      `ALTER TABLE "supervisa" DROP CONSTRAINT "FK_ae29b97b8f949dd50280e3fc0d3"`,
    );
    await queryRunner.query(
      `ALTER TABLE "citacion" DROP CONSTRAINT "FK_14ea35c6ebbd4fb228a4a10559a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "citacion" DROP CONSTRAINT "FK_e79dc5ecb4d77eee24217a4d4ab"`,
    );
    await queryRunner.query(
      `ALTER TABLE "alerta" DROP CONSTRAINT "FK_cccce215d300ed6f12dee5a8f7b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "notificacion" DROP CONSTRAINT "FK_4fcdca2522991d21d8043089a48"`,
    );
    await queryRunner.query(`DROP INDEX "public"."idx_log_actividad_usuario"`);
    await queryRunner.query(`DROP TABLE "log_actividad"`);
    await queryRunner.query(`DROP TABLE "usuario"`);
    await queryRunner.query(`DROP TABLE "administrador"`);
    await queryRunner.query(`DROP TABLE "anuncio"`);
    await queryRunner.query(`DROP TABLE "nivel"`);
    await queryRunner.query(`DROP TABLE "grado"`);
    await queryRunner.query(`DROP TABLE "paralelo"`);
    await queryRunner.query(`DROP TABLE "asesora"`);
    await queryRunner.query(`DROP TABLE "docente"`);
    await queryRunner.query(`DROP TABLE "dicta"`);
    await queryRunner.query(`DROP TABLE "dia"`);
    await queryRunner.query(`DROP TABLE "materia"`);
    await queryRunner.query(`DROP TABLE "comunicado"`);
    await queryRunner.query(`DROP TABLE "actividad"`);
    await queryRunner.query(`DROP TABLE "categoria"`);
    await queryRunner.query(`DROP TABLE "trimestre"`);
    await queryRunner.query(`DROP TABLE "evaluacion"`);
    await queryRunner.query(`DROP TABLE "inscripcion"`);
    await queryRunner.query(`DROP TABLE "estudiante"`);
    await queryRunner.query(`DROP TABLE "respuesta"`);
    await queryRunner.query(`DROP TABLE "pregunta"`);
    await queryRunner.query(`DROP TABLE "dimension"`);
    await queryRunner.query(`DROP TABLE "test"`);
    await queryRunner.query(`DROP TABLE "otorga"`);
    await queryRunner.query(`DROP TABLE "asocia"`);
    await queryRunner.query(`DROP TABLE "carrera"`);
    await queryRunner.query(`DROP TABLE "apoya"`);
    await queryRunner.query(`DROP TABLE "informe_vocacional"`);
    await queryRunner.query(`DROP TABLE "observacion"`);
    await queryRunner.query(`DROP TABLE "asistencia"`);
    await queryRunner.query(`DROP TABLE "permiso"`);
    await queryRunner.query(`DROP TABLE "tutor"`);
    await queryRunner.query(`DROP TABLE "supervisa"`);
    await queryRunner.query(`DROP TABLE "citacion"`);
    await queryRunner.query(`DROP TABLE "alerta"`);
    await queryRunner.query(`DROP TABLE "rol"`);
    await queryRunner.query(`DROP TABLE "notificacion"`);
  }
}
