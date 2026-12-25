import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { Usuario } from '../../usuario/entities/usuario.entity';
import { LogActividadModule } from '../../log-actividad/log-actividad.module';
import { SupervisaModule } from '../../usuario/supervisa/supervisa.module';
import { CitacionController } from './citacion.controller';
import { CitacionTutorController } from './citacion-tutor.controller';
import { CitacionService } from './citacion.service';
import { Citacion } from './entities/citacion.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Citacion, Inscripcion, Usuario]),
    LogActividadModule,
    SupervisaModule,
  ],
  controllers: [CitacionController, CitacionTutorController],
  providers: [CitacionService],
  exports: [CitacionService],
})
export class CitacionModule {}
