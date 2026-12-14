import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Test } from '../test/entities/test.entity';
import { DimensionController } from './dimension.controller';
import { DimensionService } from './dimension.service';
import { Dimension } from './entities/dimension.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Dimension, Test])],
  controllers: [DimensionController],
  providers: [DimensionService],
  exports: [DimensionService],
})
export class DimensionModule {}
