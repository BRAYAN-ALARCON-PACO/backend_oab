import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DictaModule } from '../../asignacion/dicta/dicta.module';
import { ComunicadoModule } from '../../aviso/comunicado/comunicado.module';
import { EvaluacionModule } from '../../calificacion/evaluacion/evaluacion.module';
import { AlertaModule } from '../../comunicacion/alerta/alerta.module';
import { AsistenciaModule } from '../../comunicacion/asistencia/asistencia.module';
import { CitacionModule } from '../../comunicacion/citacion/citacion.module';
import { ObservacionModule } from '../../comunicacion/observacion/observacion.module';
import { LogActividadModule } from '../../log-actividad/log-actividad.module';
import { InformeVocacionalModule } from '../../orientacion/informe_vocacional/informe_vocacional.module';
import { OrientacionEstudianteModule } from '../../orientacion/orientacion-estudiante.module';
import { SupervisaModule } from '../supervisa/supervisa.module';
import { UsuarioModule } from '../usuario.module';
import { EstudianteController } from './estudiante.controller';
import { Estudiante } from './entities/estudiante.entity';
import { EstudianteService } from './estudiante.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Estudiante]),
    UsuarioModule,
    LogActividadModule,
    forwardRef(() => SupervisaModule),
    forwardRef(() => EvaluacionModule),
    forwardRef(() => DictaModule),
    AsistenciaModule,
    ObservacionModule,
    CitacionModule,
    ComunicadoModule,
    AlertaModule,
    OrientacionEstudianteModule,
    InformeVocacionalModule,
  ],
  controllers: [EstudianteController],
  providers: [EstudianteService],
  exports: [EstudianteService],
})
export class EstudianteModule {}
