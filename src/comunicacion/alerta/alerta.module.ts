import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Dicta } from '../../asignacion/dicta/entities/dicta.entity';
import { EvaluacionModule } from '../../calificacion/evaluacion/evaluacion.module';
import { Trimestre } from '../../estructura/trimestre/entities/trimestre.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { DocenteModule } from '../../usuario/docente/docente.module';
import { AlertaGeneracionAutomaticaService } from './alerta-generacion-automatica.service';
import { AlertaController } from './alerta.controller';
import { AlertaService } from './alerta.service';
import { SupervisaModule } from '../../usuario/supervisa/supervisa.module';
import { Alerta } from './entities/alerta.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Alerta, Inscripcion, Dicta, Trimestre]),
    SupervisaModule,
    EvaluacionModule,
    forwardRef(() => DocenteModule),
  ],
  controllers: [AlertaController],
  providers: [AlertaService, AlertaGeneracionAutomaticaService],
  exports: [AlertaService],
})
export class AlertaModule {}
