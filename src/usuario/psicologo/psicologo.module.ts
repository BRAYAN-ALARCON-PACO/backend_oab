import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminModule } from '../../admin/admin.module';
import { LogActividadModule } from '../../log-actividad/log-actividad.module';
import { UsuarioModule } from '../usuario.module';
import { Psicologo } from './entities/psicologo.entity';
import { PsicologoController } from './psicologo.controller';
import { PsicologoOrientacionController } from './psicologo-orientacion.controller';
import { PsicologoService } from './psicologo.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Psicologo]),
    UsuarioModule,
    LogActividadModule,
    AdminModule,
  ],
  controllers: [PsicologoController, PsicologoOrientacionController],
  providers: [PsicologoService],
  exports: [PsicologoService],
})
export class PsicologoModule {}
