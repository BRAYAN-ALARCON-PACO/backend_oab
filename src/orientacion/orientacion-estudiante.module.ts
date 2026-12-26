import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InformeVocacional } from './informe_vocacional/entities/informe_vocacional.entity';
import { Materia } from '../estructura/materia/entities/materia.entity';
import { Asocia } from './asocia/entities/asocia.entity';
import { Carrera } from './carrera/entities/carrera.entity';
import { Dimension } from './dimension/entities/dimension.entity';
import { Otorga } from './otorga/entities/otorga.entity';
import { OrientacionEstudianteService } from './orientacion-estudiante.service';
import { Pregunta } from './pregunta/entities/pregunta.entity';
import { Respuesta } from './respuesta/entities/respuesta.entity';
import { Test } from './test/entities/test.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Test,
      Dimension,
      Pregunta,
      Respuesta,
      Otorga,
      Asocia,
      Materia,
      Carrera,
      InformeVocacional,
    ]),
  ],
  providers: [OrientacionEstudianteService],
  exports: [OrientacionEstudianteService],
})
export class OrientacionEstudianteModule {}
