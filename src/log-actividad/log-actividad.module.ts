import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LogActividad } from './entities/log-actividad.entity';
import { LogActividadService } from './log-actividad.service';

@Module({
  imports: [TypeOrmModule.forFeature([LogActividad])],
  providers: [LogActividadService],
  exports: [LogActividadService],
})
export class LogActividadModule {}
