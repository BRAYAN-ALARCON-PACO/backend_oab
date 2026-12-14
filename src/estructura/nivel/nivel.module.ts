import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Administrador } from '../../usuario/administrador/entities/administrador.entity';
import { Nivel } from './entities/nivel.entity';
import { NivelController } from './nivel.controller';
import { NivelService } from './nivel.service';

@Module({
  imports: [TypeOrmModule.forFeature([Nivel, Administrador])],
  controllers: [NivelController],
  providers: [NivelService],
  exports: [NivelService, TypeOrmModule],
})
export class NivelModule {}
