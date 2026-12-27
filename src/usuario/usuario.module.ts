import { Module, forwardRef } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LogActividadModule } from '../log-actividad/log-actividad.module';
import { Administrador } from './administrador/entities/administrador.entity';
import { Usuario } from './entities/usuario.entity';
import { UsuarioBuscarService } from './usuario-buscar.service';
import { UsuarioController } from './usuario.controller';
import { UsuarioService } from './usuario.service';
import { SupervisaModule } from './supervisa/supervisa.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Usuario, Administrador]),
    LogActividadModule,
    SupervisaModule,
    forwardRef(() => AuthModule),
  ],
  controllers: [UsuarioController],
  providers: [UsuarioService, UsuarioBuscarService],
  exports: [UsuarioService],
})
export class UsuarioModule {}
