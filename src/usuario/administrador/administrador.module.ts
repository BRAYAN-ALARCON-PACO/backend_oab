import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LogActividadModule } from '../../log-actividad/log-actividad.module';
import { UsuarioModule } from '../usuario.module';
import { AdministradorController } from './administrador.controller';
import { AdministradorService } from './administrador.service';
import { Nivel } from '../../estructura/nivel/entities/nivel.entity';
import { Administrador } from './entities/administrador.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Administrador, Nivel]),
    UsuarioModule,
    LogActividadModule,
  ],
  controllers: [AdministradorController],
  providers: [AdministradorService],
  exports: [AdministradorService],
})
export class AdministradorModule {}
