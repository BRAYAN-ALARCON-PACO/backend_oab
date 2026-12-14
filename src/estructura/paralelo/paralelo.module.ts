import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Grado } from '../grado/entities/grado.entity';
import { Paralelo } from './entities/paralelo.entity';
import { ParaleloController } from './paralelo.controller';
import { ParaleloService } from './paralelo.service';

@Module({
  imports: [TypeOrmModule.forFeature([Paralelo, Grado])],
  controllers: [ParaleloController],
  providers: [ParaleloService],
  exports: [ParaleloService, TypeOrmModule],
})
export class ParaleloModule {}
