import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LogActividadModule } from '../../log-actividad/log-actividad.module';
import { UsuarioModule } from '../usuario.module';
import { Tutor } from './entities/tutor.entity';
import { TutorController } from './tutor.controller';
import { TutorService } from './tutor.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Tutor]),
    UsuarioModule,
    LogActividadModule,
  ],
  controllers: [TutorController],
  providers: [TutorService],
  exports: [TutorService],
})
export class TutorModule {}
