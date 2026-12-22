import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Dicta } from '../../asignacion/dicta/entities/dicta.entity';
import { Materia } from '../../estructura/materia/entities/materia.entity';
import { Docente } from '../../usuario/docente/entities/docente.entity';
import { Estudiante } from '../../usuario/estudiante/entities/estudiante.entity';
import { LogActividadModule } from '../../log-actividad/log-actividad.module';
import { SupervisaModule } from '../../usuario/supervisa/supervisa.module';
import { Observacion } from './entities/observacion.entity';
import { ObservacionController } from './observacion.controller';
import { ObservacionTutorController } from './observacion-tutor.controller';
import { ObservacionService } from './observacion.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Observacion,
      Estudiante,
      Docente,
      Materia,
      Dicta,
    ]),
    LogActividadModule,
    SupervisaModule,
  ],
  controllers: [ObservacionController, ObservacionTutorController],
  providers: [ObservacionService],
  exports: [ObservacionService],
})
export class ObservacionModule {}
