import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Materia } from '../../estructura/materia/entities/materia.entity';
import { Paralelo } from '../../estructura/paralelo/entities/paralelo.entity';
import { Trimestre } from '../../estructura/trimestre/entities/trimestre.entity';
import { Docente } from '../../usuario/docente/entities/docente.entity';
import { Categoria } from '../categoria/entities/categoria.entity';
import { Actividad } from './entities/actividad.entity';
import { ActividadController } from './actividad.controller';
import { ActividadService } from './actividad.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Actividad,
      Materia,
      Docente,
      Trimestre,
      Categoria,
      Paralelo,
    ]),
  ],
  controllers: [ActividadController],
  providers: [ActividadService],
  exports: [ActividadService, TypeOrmModule],
})
export class ActividadModule {}
