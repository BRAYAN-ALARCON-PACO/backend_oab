import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Nivel } from '../../estructura/nivel/entities/nivel.entity';
import { Administrador } from '../../usuario/administrador/entities/administrador.entity';
import { AnuncioController } from './anuncio.controller';
import { AnuncioService } from './anuncio.service';
import { Anuncio } from './entities/anuncio.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Anuncio, Nivel, Administrador])],
  controllers: [AnuncioController],
  providers: [AnuncioService],
})
export class AnuncioModule {}
