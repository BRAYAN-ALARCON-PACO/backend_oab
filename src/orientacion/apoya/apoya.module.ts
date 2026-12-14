import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Dimension } from '../dimension/entities/dimension.entity';
import { ApoyaController } from './apoya.controller';
import { ApoyaService } from './apoya.service';
import { Apoya } from './entities/apoya.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Apoya, Dimension])],
  controllers: [ApoyaController],
  providers: [ApoyaService],
  exports: [ApoyaService],
})
export class ApoyaModule {}
