import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Alerta } from '../comunicacion/alerta/entities/alerta.entity';
import { Asistencia } from '../comunicacion/asistencia/entities/asistencia.entity';
import { Grado } from '../estructura/grado/entities/grado.entity';
import { Nivel } from '../estructura/nivel/entities/nivel.entity';
import { Paralelo } from '../estructura/paralelo/entities/paralelo.entity';
import { Trimestre } from '../estructura/trimestre/entities/trimestre.entity';
import { LogActividad } from '../log-actividad/entities/log-actividad.entity';
import { InformeVocacional } from '../orientacion/informe_vocacional/entities/informe_vocacional.entity';
import { Permiso } from '../comunicacion/permiso/entities/permiso.entity';
import { AdminContextService } from './admin-context.service';
import { AdminController } from './admin.controller';
import { AdminInicioService } from './admin-inicio.service';
import { AsistenciaModule } from '../comunicacion/asistencia/asistencia.module';
import { PermisoModule } from '../comunicacion/permiso/permiso.module';
import { EvaluacionModule } from '../calificacion/evaluacion/evaluacion.module';
import { Inscripcion } from '../inscripcion/entities/inscripcion.entity';
import { AdminAsistenciaService } from './admin-asistencia.service';
import { AdminOrientacionService } from './admin-orientacion.service';
import { AdminReportesService } from './admin-reportes.service';
import { OrientacionEstudianteModule } from '../orientacion/orientacion-estudiante.module';
import { CitacionModule } from '../comunicacion/citacion/citacion.module';
import { Dicta } from '../asignacion/dicta/entities/dicta.entity';
import { Citacion } from '../comunicacion/citacion/entities/citacion.entity';
import { Administrador } from '../usuario/administrador/entities/administrador.entity';
import { AlcanceNivelAdminService } from './alcance-nivel-admin.service';

@Module({
  imports: [
    EvaluacionModule,
    AsistenciaModule,
    PermisoModule,
    OrientacionEstudianteModule,
    CitacionModule,
    TypeOrmModule.forFeature([
      Nivel,
      Grado,
      Paralelo,
      Trimestre,
      Permiso,
      InformeVocacional,
      Alerta,
      Asistencia,
      LogActividad,
      Inscripcion,
      Dicta,
      Citacion,
      Administrador,
    ]),
  ],
  controllers: [AdminController],
  providers: [
    AlcanceNivelAdminService,
    AdminContextService,
    AdminInicioService,
    AdminReportesService,
    AdminAsistenciaService,
    AdminOrientacionService,
  ],
  exports: [AdminOrientacionService, AlcanceNivelAdminService],
})
export class AdminModule {}
