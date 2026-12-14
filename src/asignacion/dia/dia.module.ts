import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Dia } from './entities/dia.entity';
import { DiaController } from './dia.controller';
import { DiaService } from './dia.service';

@Module({
  imports: [TypeOrmModule.forFeature([Dia])],
  controllers: [DiaController],
  providers: [DiaService],
  exports: [DiaService, TypeOrmModule],
})
export class DiaModule {}
