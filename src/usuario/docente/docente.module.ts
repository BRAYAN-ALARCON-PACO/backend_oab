import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Asesora } from '../../asignacion/asesora/entities/asesora.entity';
import { DictaModule } from '../../asignacion/dicta/dicta.module';
import { Dicta } from '../../asignacion/dicta/entities/dicta.entity';
import { ActividadModule } from '../../calificacion/actividad/actividad.module';
import { CategoriaModule } from '../../calificacion/categoria/categoria.module';
import { EvaluacionModule } from '../../calificacion/evaluacion/evaluacion.module';
import { Actividad } from '../../calificacion/actividad/entities/actividad.entity';
import { Categoria } from '../../calificacion/categoria/entities/categoria.entity';
import { Evaluacion } from '../../calificacion/evaluacion/entities/evaluacion.entity';
import { Alerta } from '../../comunicacion/alerta/entities/alerta.entity';
import { AlertaModule } from '../../comunicacion/alerta/alerta.module';
import { Asistencia } from '../../comunicacion/asistencia/entities/asistencia.entity';
import { AsistenciaModule } from '../../comunicacion/asistencia/asistencia.module';
import { Citacion } from '../../comunicacion/citacion/entities/citacion.entity';
import { CitacionModule } from '../../comunicacion/citacion/citacion.module';
import { Observacion } from '../../comunicacion/observacion/entities/observacion.entity';
import { ObservacionModule } from '../../comunicacion/observacion/observacion.module';
import { PermisoModule } from '../../comunicacion/permiso/permiso.module';
import { Supervisa } from '../supervisa/entities/supervisa.entity';
import { ComunicadoModule } from '../../aviso/comunicado/comunicado.module';
import { NotificacionModule } from '../../aviso/notificacion/notificacion.module';
import { Paralelo } from '../../estructura/paralelo/entities/paralelo.entity';
import { Trimestre } from '../../estructura/trimestre/entities/trimestre.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { ConsejoModule } from '../../consejo/consejo.module';
import { LogActividadModule } from '../../log-actividad/log-actividad.module';
import { SupervisaModule } from '../supervisa/supervisa.module';
import { UsuarioModule } from '../usuario.module';
import { DocenteContextService } from './docente-context.service';
import { DocentePanelService } from './docente-panel.service';
import { DocenteCalificacionService } from './docente-calificacion.service';
import { DocenteAsesoriaService } from './docente-asesoria.service';
import { DocenteController } from './docente.controller';
import { DocenteService } from './docente.service';
import { Docente } from './entities/docente.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Docente,
      Dicta,
      Asesora,
      Inscripcion,
      Trimestre,
      Paralelo,
      Alerta,
      Citacion,
      Supervisa,
      Categoria,
      Actividad,
      Evaluacion,
      Asistencia,
      Observacion,
    ]),
    UsuarioModule,
    LogActividadModule,
    ActividadModule,
    EvaluacionModule,
    CategoriaModule,
    CitacionModule,
    ObservacionModule,
    forwardRef(() => AlertaModule),
    AsistenciaModule,
    PermisoModule,
    NotificacionModule,
    ComunicadoModule,
    DictaModule,
    forwardRef(() => SupervisaModule),
    forwardRef(() => ConsejoModule),
  ],
  controllers: [DocenteController],
  providers: [
    DocenteService,
    DocenteContextService,
    DocentePanelService,
    DocenteCalificacionService,
    DocenteAsesoriaService,
  ],
  exports: [
    DocenteService,
    DocenteContextService,
    DocenteCalificacionService,
  ],
})
export class DocenteModule {}
