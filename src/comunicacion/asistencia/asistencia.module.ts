import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Estudiante } from '../../usuario/estudiante/entities/estudiante.entity';
import { SupervisaModule } from '../../usuario/supervisa/supervisa.module';
import { Supervisa } from '../../usuario/supervisa/entities/supervisa.entity';
import { Permiso } from '../permiso/entities/permiso.entity';
import { AsistenciaController } from './asistencia.controller';
import { AsistenciaService } from './asistencia.service';
import { Asistencia } from './entities/asistencia.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Asistencia, Estudiante, Permiso, Supervisa]),
    SupervisaModule,
  ],
  controllers: [AsistenciaController],
  providers: [AsistenciaService],
})
export class AsistenciaModule {}
