import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Dicta } from '../../asignacion/dicta/entities/dicta.entity';
import { Materia } from '../../estructura/materia/entities/materia.entity';
import { Paralelo } from '../../estructura/paralelo/entities/paralelo.entity';
import { Docente } from '../../usuario/docente/entities/docente.entity';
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
    ]),
  ],
  controllers: [ComunicadoController],
  providers: [ComunicadoService],
})
export class ComunicadoModule {}