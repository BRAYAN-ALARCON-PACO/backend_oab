import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LogActividadModule } from '../../log-actividad/log-actividad.module';
import { UsuarioModule } from '../usuario.module';
import { EstudianteController } from './estudiante.controller';
import { Estudiante } from './entities/estudiante.entity';
import { EstudianteService } from './estudiante.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Estudiante]),
    UsuarioModule,
    LogActividadModule,
  ],
  controllers: [EstudianteController],
  providers: [EstudianteService],
  exports: [EstudianteService],
})
export class EstudianteModule {}
