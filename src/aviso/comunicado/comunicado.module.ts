import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Dicta } from '../../asignacion/dicta/entities/dicta.entity';
import { Materia } from '../../estructura/materia/entities/materia.entity';
import { Paralelo } from '../../estructura/paralelo/entities/paralelo.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { Docente } from '../../usuario/docente/entities/docente.entity';
import { Supervisa } from '../../usuario/supervisa/entities/supervisa.entity';
import { ComunicadoController } from './comunicado.controller';
import { ComunicadoService } from './comunicado.service';
import { Comunicado } from './entities/comunicado.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Comunicado,
      Docente,
      Materia,
      Paralelo,
      Dicta,
      Inscripcion,
      Supervisa,
    ]),
  ],
  controllers: [ComunicadoController],
  providers: [ComunicadoService],
})
export class ComunicadoModule {}
