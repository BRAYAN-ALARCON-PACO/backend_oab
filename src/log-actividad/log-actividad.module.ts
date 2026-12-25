import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LogActividad } from './entities/log-actividad.entity';
import { LogActividadController } from './log-actividad.controller';
import { LogActividadService } from './log-actividad.service';

@Module({
  imports: [TypeOrmModule.forFeature([LogActividad])],
  controllers: [LogActividadController],
  providers: [LogActividadService],
  exports: [LogActividadService],
})
export class LogActividadModule {}
