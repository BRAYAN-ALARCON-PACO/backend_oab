import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LogActividadModule } from '../../log-actividad/log-actividad.module';
import { UsuarioModule } from '../usuario.module';
import { DocenteController } from './docente.controller';
import { DocenteService } from './docente.service';
import { Docente } from './entities/docente.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Docente]),
    UsuarioModule,
    LogActividadModule,
  ],
  controllers: [DocenteController],
  providers: [DocenteService],
  exports: [DocenteService],
})
export class DocenteModule {}
