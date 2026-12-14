import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Estudiante } from '../../usuario/estudiante/entities/estudiante.entity';
import { Pregunta } from '../pregunta/entities/pregunta.entity';
import { Respuesta } from './entities/respuesta.entity';
import { RespuestaController } from './respuesta.controller';
import { RespuestaService } from './respuesta.service';

@Module({
  imports: [TypeOrmModule.forFeature([Respuesta, Pregunta, Estudiante])],
  controllers: [RespuestaController],
  providers: [RespuestaService],
  exports: [RespuestaService],
})
export class RespuestaModule {}
