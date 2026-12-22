import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Asesora } from '../../asignacion/asesora/entities/asesora.entity';
import { Dicta } from '../../asignacion/dicta/entities/dicta.entity';
import { DictaModule } from '../../asignacion/dicta/dicta.module';
import { Comunicado } from '../../aviso/comunicado/entities/comunicado.entity';
import { EvaluacionModule } from '../../calificacion/evaluacion/evaluacion.module';
import { Alerta } from '../../comunicacion/alerta/entities/alerta.entity';
import { Asistencia } from '../../comunicacion/asistencia/entities/asistencia.entity';
import { Citacion } from '../../comunicacion/citacion/entities/citacion.entity';
import { Observacion } from '../../comunicacion/observacion/entities/observacion.entity';
import { Trimestre } from '../../estructura/trimestre/entities/trimestre.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { LogActividadModule } from '../../log-actividad/log-actividad.module';
import { Estudiante } from '../estudiante/entities/estudiante.entity';
import { Tutor } from '../tutor/entities/tutor.entity';
import { Supervisa } from './entities/supervisa.entity';
import { TutorSupervisaGuard } from './guards/tutor-supervisa.guard';
import { SupervisaController } from './supervisa.controller';
import { SupervisaService } from './supervisa.service';
import { SupervisaTutorDashboardService } from './supervisa-tutor-dashboard.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Supervisa,
      Estudiante,
      Tutor,
      Inscripcion,
      Asistencia,
      Alerta,
      Citacion,
      Observacion,
      Trimestre,
      Dicta,
      Comunicado,
      Asesora,
    ]),
    LogActividadModule,
    forwardRef(() => DictaModule),
    forwardRef(() => EvaluacionModule),
  ],
  controllers: [SupervisaController],
  providers: [
    SupervisaService,
    SupervisaTutorDashboardService,
    TutorSupervisaGuard,
  ],
  exports: [
    SupervisaService,
    SupervisaTutorDashboardService,
    TutorSupervisaGuard,
  ],
})
export class SupervisaModule {}
