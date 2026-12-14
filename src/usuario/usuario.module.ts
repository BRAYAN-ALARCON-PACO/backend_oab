import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LogActividadModule } from '../log-actividad/log-actividad.module';
import { Usuario } from './entities/usuario.entity';
import { UsuarioController } from './usuario.controller';
import { UsuarioService } from './usuario.service';
import { SupervisaModule } from './supervisa/supervisa.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Usuario]),
    LogActividadModule,
    SupervisaModule,
  ],
  controllers: [UsuarioController],
  providers: [UsuarioService],
  exports: [UsuarioService],
})
export class UsuarioModule {}
