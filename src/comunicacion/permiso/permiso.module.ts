import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LogActividadModule } from '../../log-actividad/log-actividad.module';
import { Asistencia } from '../asistencia/entities/asistencia.entity';
import { Administrador } from '../../usuario/administrador/entities/administrador.entity';
import { SupervisaModule } from '../../usuario/supervisa/supervisa.module';
import { Tutor } from '../../usuario/tutor/entities/tutor.entity';
import { Permiso } from './entities/permiso.entity';
import { PermisoController } from './permiso.controller';
import { PermisoTutorController } from './permiso-tutor.controller';
import { PermisoService } from './permiso.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Permiso, Tutor, Administrador, Asistencia]),
    LogActividadModule,
    SupervisaModule,
  ],
  controllers: [PermisoController, PermisoTutorController],
  providers: [PermisoService],
})
export class PermisoModule {}
