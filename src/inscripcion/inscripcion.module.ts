import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Paralelo } from '../estructura/paralelo/entities/paralelo.entity';
import { Estudiante } from '../usuario/estudiante/entities/estudiante.entity';
import { Inscripcion } from './entities/inscripcion.entity';
import { InscripcionController } from './inscripcion.controller';
import { InscripcionService } from './inscripcion.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Inscripcion, Estudiante, Paralelo]),
  ],
  controllers: [InscripcionController],
  providers: [InscripcionService],
  exports: [InscripcionService, TypeOrmModule],
})
export class InscripcionModule {}