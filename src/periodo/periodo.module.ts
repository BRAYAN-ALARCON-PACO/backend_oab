import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Trimestre } from '../estructura/trimestre/entities/trimestre.entity';
import { PeriodoController } from './periodo.controller';
import { PeriodoService } from './periodo.service';

@Module({
  imports: [TypeOrmModule.forFeature([Trimestre])],
  controllers: [PeriodoController],
  providers: [PeriodoService],
  exports: [PeriodoService],
})
export class PeriodoModule {}
