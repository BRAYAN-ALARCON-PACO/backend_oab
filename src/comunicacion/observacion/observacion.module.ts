import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Dicta } from '../../asignacion/dicta/entities/dicta.entity';
import { Materia } from '../../estructura/materia/entities/materia.entity';
import { Docente } from '../../usuario/docente/entities/docente.entity';
import { Estudiante } from '../../usuario/estudiante/entities/estudiante.entity';
import { SupervisaModule } from '../../usuario/supervisa/supervisa.module';
import { Observacion } from './entities/observacion.entity';
import { ObservacionController } from './observacion.controller';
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
    SupervisaModule,
  ],
  controllers: [ObservacionController],
  providers: [ObservacionService],
})
export class ObservacionModule {}
