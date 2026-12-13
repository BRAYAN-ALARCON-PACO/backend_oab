import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { AlertaController } from './alerta.controller';
import { AlertaService } from './alerta.service';
import { Alerta } from './entities/alerta.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Alerta, Inscripcion])],
  controllers: [AlertaController],
  providers: [AlertaService],
})
export class AlertaModule {}