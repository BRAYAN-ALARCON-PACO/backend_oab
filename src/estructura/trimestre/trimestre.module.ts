import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Trimestre } from './entities/trimestre.entity';
import { TrimestreController } from './trimestre.controller';
import { TrimestreService } from './trimestre.service';

@Module({
  imports: [TypeOrmModule.forFeature([Trimestre])],
  controllers: [TrimestreController],
  providers: [TrimestreService],
  exports: [TrimestreService, TypeOrmModule],
})
export class TrimestreModule {}
