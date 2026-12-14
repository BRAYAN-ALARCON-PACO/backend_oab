import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Materia } from '../../estructura/materia/entities/materia.entity';
import { Dimension } from '../dimension/entities/dimension.entity';
import { Otorga } from './entities/otorga.entity';
import { OtorgaController } from './otorga.controller';
import { OtorgaService } from './otorga.service';

@Module({
  imports: [TypeOrmModule.forFeature([Otorga, Dimension, Materia])],
  controllers: [OtorgaController],
  providers: [OtorgaService],
  exports: [OtorgaService],
})
export class OtorgaModule {}
