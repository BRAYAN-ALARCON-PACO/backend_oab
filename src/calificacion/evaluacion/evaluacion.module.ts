import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { Actividad } from '../actividad/entities/actividad.entity';
import { Evaluacion } from './entities/evaluacion.entity';
import { EvaluacionController } from './evaluacion.controller';
import { EvaluacionService } from './evaluacion.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Evaluacion, Inscripcion, Actividad]),
  ],
  controllers: [EvaluacionController],
  providers: [EvaluacionService],
  exports: [EvaluacionService, TypeOrmModule],
})
export class EvaluacionModule {}