import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Dicta } from '../../asignacion/dicta/entities/dicta.entity';
import { Grado } from '../../estructura/grado/entities/grado.entity';
import { Nivel } from '../../estructura/nivel/entities/nivel.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { Administrador } from '../../usuario/administrador/entities/administrador.entity';
import { Supervisa } from '../../usuario/supervisa/entities/supervisa.entity';
import { AnuncioController } from './anuncio.controller';
import { AnuncioService } from './anuncio.service';
import { Anuncio } from './entities/anuncio.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Anuncio,
      Nivel,
      Administrador,
      Dicta,
      Grado,
      Inscripcion,
      Supervisa,
    ]),
  ],
  controllers: [AnuncioController],
  providers: [AnuncioService],
})
export class AnuncioModule {}
