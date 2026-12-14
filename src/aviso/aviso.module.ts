import { Module } from '@nestjs/common';
import { ComunicadoModule } from './comunicado/comunicado.module';
import { AnuncioModule } from './anuncio/anuncio.module';
import { NotificacionModule } from './notificacion/notificacion.module';

@Module({
  imports: [ComunicadoModule, AnuncioModule, NotificacionModule],
})
export class AvisoModule {}
