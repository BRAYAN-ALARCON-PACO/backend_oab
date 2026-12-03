import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Rol } from '../rol/entities/rol.entity';
import { Administrador } from '../usuario/administrador/entities/administrador.entity';
import { Usuario } from '../usuario/entities/usuario.entity';
import { DatabaseSeedService } from './database-seed.service';

@Module({
  imports: [TypeOrmModule.forFeature([Rol, Usuario, Administrador])],
  providers: [DatabaseSeedService],
})
export class DatabaseSeedModule {}
