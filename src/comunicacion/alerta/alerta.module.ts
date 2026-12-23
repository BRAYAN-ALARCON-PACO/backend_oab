import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Dicta } from '../../asignacion/dicta/entities/dicta.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { SupervisaModule } from '../../usuario/supervisa/supervisa.module';
import { AlertaController } from './alerta.controller';
import { AlertaService } from './alerta.service';
import { Alerta } from './entities/alerta.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Alerta, Inscripcion, Dicta]),
    SupervisaModule,
  ],
  controllers: [AlertaController],
  providers: [AlertaService],
  exports: [AlertaService],
})
export class AlertaModule {}
