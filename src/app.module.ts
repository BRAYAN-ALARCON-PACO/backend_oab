import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ServeStaticModule } from '@nestjs/serve-static';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { join } from 'path';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { LogActividadModule } from './log-actividad/log-actividad.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { envValidationSchema } from './config/env.validation';
import { DatabaseSeedModule } from './database/database-seed.module';
import { typeOrmConfig } from './database/typeorm.config';
import { RolModule } from './rol/rol.module';
import { AdministradorModule } from './usuario/administrador/administrador.module';
import { DocenteModule } from './usuario/docente/docente.module';
import { EstudianteModule } from './usuario/estudiante/estudiante.module';
import { SupervisaModule } from './usuario/supervisa/supervisa.module';
import { TutorModule } from './usuario/tutor/tutor.module';
import { UsuarioModule } from './usuario/usuario.module';
import { EstructuraModule } from './estructura/estructura.module';
import { AsignacionModule } from './asignacion/asignacion.module';
import { InscripcionModule } from './inscripcion/inscripcion.module';
import { CalificacionModule } from './calificacion/calificacion.module';
import { ComunicacionModule } from './comunicacion/comunicacion.module';
import { ImagenModule } from './imagen/imagen.module';
import { AvisoModule } from './aviso/aviso.module';
import { OrientacionModule } from './orientacion/orientacion.module';
import { ConsejoModule } from './consejo/consejo.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envValidationSchema,
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: typeOrmConfig,
    }),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        throttlers: [
          {
            name: 'default',
            ttl: Number(config.get('THROTTLE_TTL') ?? 60000),
            limit: Number(config.get('THROTTLE_LIMIT') ?? 100),
          },
        ],
        errorMessage:
          'Demasiadas solicitudes. Intente nuevamente en un momento.',
      }),
    }),
    RolModule,
    UsuarioModule,
    AdministradorModule,
    DocenteModule,
    EstudianteModule,
    TutorModule,
    SupervisaModule,
    LogActividadModule,
    AuthModule,
    DatabaseSeedModule,
    EstructuraModule,
    AsignacionModule,
    InscripcionModule,
    CalificacionModule,
    ComunicacionModule,
    ImagenModule,
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'public', 'imagenes'),
      serveRoot: '/imagenes',
      serveStaticOptions: {
        index: false,
        fallthrough: true,
      },
    }),
    AvisoModule,
    OrientacionModule,
    ConsejoModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
