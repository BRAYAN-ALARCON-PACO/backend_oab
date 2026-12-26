import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Dicta } from '../asignacion/dicta/entities/dicta.entity';
import { EvaluacionModule } from '../calificacion/evaluacion/evaluacion.module';
import { Trimestre } from '../estructura/trimestre/entities/trimestre.entity';
import { Inscripcion } from '../inscripcion/entities/inscripcion.entity';
import { ConsejoController } from './consejo.controller';
import { ConsejoService } from './consejo.service';
import { ConsejoDetalle } from './entities/consejo-detalle.entity';
import { ConsejoReporte } from './entities/consejo-reporte.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ConsejoReporte,
      ConsejoDetalle,
      Inscripcion,
      Trimestre,
      Dicta,
    ]),
    forwardRef(() => EvaluacionModule),
  ],
  controllers: [ConsejoController],
  providers: [ConsejoService],
  exports: [ConsejoService],
})
export class ConsejoModule {}
