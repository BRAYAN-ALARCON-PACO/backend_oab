import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Carrera } from '../carrera/entities/carrera.entity';
import { Dimension } from '../dimension/entities/dimension.entity';
import { AsociaController } from './asocia.controller';
import { AsociaService } from './asocia.service';
import { Asocia } from './entities/asocia.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Asocia, Dimension, Carrera])],
  controllers: [AsociaController],
  providers: [AsociaService],
  exports: [AsociaService],
})
export class AsociaModule {}
