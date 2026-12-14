import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Dimension } from '../dimension/entities/dimension.entity';
import { Pregunta } from './entities/pregunta.entity';
import { PreguntaController } from './pregunta.controller';
import { PreguntaService } from './pregunta.service';

@Module({
  imports: [TypeOrmModule.forFeature([Pregunta, Dimension])],
  controllers: [PreguntaController],
  providers: [PreguntaService],
  exports: [PreguntaService],
})
export class PreguntaModule {}
