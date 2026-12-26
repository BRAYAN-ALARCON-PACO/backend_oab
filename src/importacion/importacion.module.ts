import { Module } from '@nestjs/common';
import { EstudianteModule } from '../usuario/estudiante/estudiante.module';
import { ImportacionController } from './importacion.controller';
import { ImportacionService } from './importacion.service';

@Module({
  imports: [EstudianteModule],
  controllers: [ImportacionController],
  providers: [ImportacionService],
})
export class ImportacionModule {}
