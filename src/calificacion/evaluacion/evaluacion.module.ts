import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Trimestre } from '../../estructura/trimestre/entities/trimestre.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { LogActividadModule } from '../../log-actividad/log-actividad.module';
import { SupervisaModule } from '../../usuario/supervisa/supervisa.module';
import { Actividad } from '../actividad/entities/actividad.entity';
import { Evaluacion } from './entities/evaluacion.entity';
import { EvaluacionController } from './evaluacion.controller';
import { EvaluacionTutorController } from './evaluacion-tutor.controller';
import { EvaluacionService } from './evaluacion.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Evaluacion, Inscripcion, Actividad, Trimestre]),
    LogActividadModule,
    forwardRef(() => SupervisaModule),
  ],
  controllers: [EvaluacionController, EvaluacionTutorController],
  providers: [EvaluacionService],
  exports: [EvaluacionService, TypeOrmModule],
})
export class EvaluacionModule {}
