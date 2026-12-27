import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ScheduleModule } from '@nestjs/schedule';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ServeStaticModule } from '@nestjs/serve-static';
import { ThrottlerModule } from '@nestjs/throttler';
import { AppThrottlerGuard } from './auth/guards/app-throttler.guard';
import { TypeOrmModule } from '@nestjs/typeorm';
import { join } from 'path';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { LogActividadModule } from './log-actividad/log-actividad.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { CargosGuard } from './common/guards/cargos.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { AuditoriaInterceptor } from './common/interceptors/auditoria.interceptor';
import { envValidationSchema } from './config/env.validation';
import { DatabaseSeedModule } from './database/database-seed.module';
import { typeOrmConfig } from './database/typeorm.config';
import { RolModule } from './rol/rol.module';
import { AdministradorModule } from './usuario/administrador/administrador.module';
import { DocenteModule } from './usuario/docente/docente.module';
import { EstudianteModule } from './usuario/estudiante/estudiante.module';
import { SupervisaModule } from './usuario/supervisa/supervisa.module';
import { TutorModule } from './usuario/tutor/tutor.module';
import { PsicologoModule } from './usuario/psicologo/psicologo.module';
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
import { AdminModule } from './admin/admin.module';
import { ImportacionModule } from './importacion/importacion.module';
import { GestionEscolarModule } from './gestion-escolar/gestion-escolar.module';
import { PeriodoModule } from './periodo/periodo.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envValidationSchema,
    }),
    EventEmitterModule.forRoot(),
    ScheduleModule.forRoot(),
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
    PsicologoModule,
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
    AdminModule,
    ImportacionModule,
    GestionEscolarModule,
    PeriodoModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    { provide: APP_GUARD, useClass: AppThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_GUARD, useClass: CargosGuard },
    { provide: APP_INTERCEPTOR, useClass: AuditoriaInterceptor },
  ],
})
export class AppModule {}
