import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Actividad } from '../calificacion/actividad/entities/actividad.entity';
import { Evaluacion } from '../calificacion/evaluacion/entities/evaluacion.entity';
import { EvaluacionModule } from '../calificacion/evaluacion/evaluacion.module';
import { Grado } from '../estructura/grado/entities/grado.entity';
import { Nivel } from '../estructura/nivel/entities/nivel.entity';
import { Paralelo } from '../estructura/paralelo/entities/paralelo.entity';
import { Trimestre } from '../estructura/trimestre/entities/trimestre.entity';
import { Inscripcion } from '../inscripcion/entities/inscripcion.entity';
import { GestionEscolarController } from './gestion-escolar.controller';
import { GestionEscolarService } from './gestion-escolar.service';

@Module({
  imports: [
    EvaluacionModule,
    TypeOrmModule.forFeature([
      Trimestre,
      Actividad,
      Evaluacion,
      Inscripcion,
      Grado,
      Nivel,
      Paralelo,
    ]),
  ],
  controllers: [GestionEscolarController],
  providers: [GestionEscolarService],
  exports: [GestionEscolarService],
})
export class GestionEscolarModule {}
