import { Module } from '@nestjs/common';
import { AsistenciaModule } from './asistencia/asistencia.module';
import { PermisoModule } from './permiso/permiso.module';
import { ObservacionModule } from './observacion/observacion.module';
import { AlertaModule } from './alerta/alerta.module';
import { CitacionModule } from './citacion/citacion.module';

@Module({
  imports: [
    AsistenciaModule,
    PermisoModule,
    ObservacionModule,
    AlertaModule,
    CitacionModule,
  ],
})
export class ComunicacionModule {}
