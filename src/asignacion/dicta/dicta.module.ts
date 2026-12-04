import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Materia } from '../../estructura/materia/entities/materia.entity';
import { Paralelo } from '../../estructura/paralelo/entities/paralelo.entity';
import { Docente } from '../../usuario/docente/entities/docente.entity';
import { Dia } from '../dia/entities/dia.entity';
import { Dicta } from './entities/dicta.entity';
import { DictaController } from './dicta.controller';
import { DictaService } from './dicta.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Dicta, Paralelo, Docente, Materia, Dia]),
  ],
  controllers: [DictaController],
  providers: [DictaService],
  exports: [DictaService, TypeOrmModule],
})
export class DictaModule {}