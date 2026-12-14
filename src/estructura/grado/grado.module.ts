import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Nivel } from '../nivel/entities/nivel.entity';
import { Grado } from './entities/grado.entity';
import { GradoController } from './grado.controller';
import { GradoService } from './grado.service';

@Module({
  imports: [TypeOrmModule.forFeature([Grado, Nivel])],
  controllers: [GradoController],
  providers: [GradoService],
  exports: [GradoService, TypeOrmModule],
})
export class GradoModule {}
