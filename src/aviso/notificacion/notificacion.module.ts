import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Alerta } from '../../comunicacion/alerta/entities/alerta.entity';
import { Asistencia } from '../../comunicacion/asistencia/entities/asistencia.entity';
import { Citacion } from '../../comunicacion/citacion/entities/citacion.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { InformeVocacional } from '../../orientacion/informe_vocacional/entities/informe_vocacional.entity';
import { Asesora } from '../../asignacion/asesora/entities/asesora.entity';
import { SupervisaModule } from '../../usuario/supervisa/supervisa.module';
import { Usuario } from '../../usuario/entities/usuario.entity';
import { DestinatariosService } from './destinatarios.service';
import { NotificacionEnriquecimientoService } from './notificacion-enriquecimiento.service';
import { NotificacionListener } from './notificacion.listener';
import { Notificacion } from './entities/notificacion.entity';
import { NotificacionController } from './notificacion.controller';
import { NotificacionService } from './notificacion.service';

@Module({
  imports: [
    SupervisaModule,
    TypeOrmModule.forFeature([
      Notificacion,
      Usuario,
      Alerta,
      Citacion,
      Inscripcion,
      Asistencia,
      InformeVocacional,
      Asesora,
    ]),
  ],
  controllers: [NotificacionController],
  providers: [
    NotificacionService,
    NotificacionEnriquecimientoService,
    DestinatariosService,
    NotificacionListener,
  ],
  exports: [NotificacionService],
})
export class NotificacionModule {}
