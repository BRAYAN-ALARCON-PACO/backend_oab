import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Administrador } from '../../usuario/administrador/entities/administrador.entity';
import { Tutor } from '../../usuario/tutor/entities/tutor.entity';
import { Permiso } from './entities/permiso.entity';
import { PermisoController } from './permiso.controller';
import { PermisoService } from './permiso.service';

@Module({
  imports: [TypeOrmModule.forFeature([Permiso, Tutor, Administrador])],
  controllers: [PermisoController],
  providers: [PermisoService],
})
export class PermisoModule {}
