import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Estudiante } from '../estudiante/entities/estudiante.entity';
import { Tutor } from '../tutor/entities/tutor.entity';
import { Supervisa } from './entities/supervisa.entity';
import { SupervisaController } from './supervisa.controller';
import { SupervisaService } from './supervisa.service';

@Module({
  imports: [TypeOrmModule.forFeature([Supervisa, Estudiante, Tutor])],
  controllers: [SupervisaController],
  providers: [SupervisaService],
  exports: [SupervisaService],
})
export class SupervisaModule {}