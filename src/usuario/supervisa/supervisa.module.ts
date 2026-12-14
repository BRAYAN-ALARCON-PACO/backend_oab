import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { LogActividadModule } from '../../log-actividad/log-actividad.module';
import { Estudiante } from '../estudiante/entities/estudiante.entity';
import { Tutor } from '../tutor/entities/tutor.entity';
import { Supervisa } from './entities/supervisa.entity';
import { TutorSupervisaGuard } from './guards/tutor-supervisa.guard';
import { SupervisaController } from './supervisa.controller';
import { SupervisaService } from './supervisa.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Supervisa, Estudiante, Tutor, Inscripcion]),
    LogActividadModule,
  ],
  controllers: [SupervisaController],
  providers: [SupervisaService, TutorSupervisaGuard],
  exports: [SupervisaService, TutorSupervisaGuard],
})
export class SupervisaModule {}
