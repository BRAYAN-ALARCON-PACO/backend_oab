import { MigrationInterface, QueryRunner } from 'typeorm';

export class RefreshTokenRotation1797000000000 implements MigrationInterface {
  name = 'RefreshTokenRotation1797000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "refresh_token" (
        "id_refresh_token" SERIAL NOT NULL,
        "jti" uuid NOT NULL,
        "id_usuario" integer NOT NULL,
        "expires_at" TIMESTAMP WITH TIME ZONE NOT NULL,
        "revoked_at" TIMESTAMP WITH TIME ZONE,
        "replaced_by_jti" uuid,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_refresh_token" PRIMARY KEY ("id_refresh_token"),
        CONSTRAINT "UQ_refresh_token_jti" UNIQUE ("jti"),
        CONSTRAINT "FK_refresh_token_usuario" FOREIGN KEY ("id_usuario")
          REFERENCES "usuario"("id_usuario") ON DELETE CASCADE ON UPDATE NO ACTION
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_refresh_token_usuario_revoked"
      ON "refresh_token" ("id_usuario", "revoked_at")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "refresh_token"`);
  }
}
