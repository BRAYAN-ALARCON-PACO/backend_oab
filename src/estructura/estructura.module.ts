import { Module } from '@nestjs/common';
import { NivelModule } from './nivel/nivel.module';
import { MateriaModule } from './materia/materia.module';
import { TrimestreModule } from './trimestre/trimestre.module';
import { GradoModule } from './grado/grado.module';
import { ParaleloModule } from './paralelo/paralelo.module';

@Module({
  imports: [
    NivelModule,
    MateriaModule,
    TrimestreModule,
    GradoModule,
    ParaleloModule,
  ],
})
export class EstructuraModule {}
