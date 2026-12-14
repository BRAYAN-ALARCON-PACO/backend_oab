import { Module } from '@nestjs/common';
import { CategoriaModule } from './categoria/categoria.module';
import { ActividadModule } from './actividad/actividad.module';
import { EvaluacionModule } from './evaluacion/evaluacion.module';

@Module({
  imports: [CategoriaModule, ActividadModule, EvaluacionModule],
})
export class CalificacionModule {}
