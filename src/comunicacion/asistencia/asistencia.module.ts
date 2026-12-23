import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LogActividadModule } from '../../log-actividad/log-actividad.module';
import { Dicta } from '../../asignacion/dicta/entities/dicta.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { Trimestre } from '../../estructura/trimestre/entities/trimestre.entity';
import { Estudiante } from '../../usuario/estudiante/entities/estudiante.entity';
import { SupervisaModule } from '../../usuario/supervisa/supervisa.module';
import { Supervisa } from '../../usuario/supervisa/entities/supervisa.entity';
import { Permiso } from '../permiso/entities/permiso.entity';
import { AsistenciaController } from './asistencia.controller';
import { AsistenciaTutorController } from './asistencia-tutor.controller';
import { AsistenciaService } from './asistencia.service';
import { Asistencia } from './entities/asistencia.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Asistencia,
      Estudiante,
      Permiso,
      Supervisa,
      Trimestre,
      Dicta,
      Inscripcion,
    ]),
    LogActividadModule,
    SupervisaModule,
  ],
  controllers: [AsistenciaController, AsistenciaTutorController],
  providers: [AsistenciaService],
  exports: [AsistenciaService],
})
export class AsistenciaModule {}
