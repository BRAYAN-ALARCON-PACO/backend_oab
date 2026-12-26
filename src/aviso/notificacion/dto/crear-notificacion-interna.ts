import { TipoNotificacion } from '../enums/tipo-notificacion.enum';

export interface CrearNotificacionInterna {
  tipo: TipoNotificacion;
  titulo: string;
  mensaje: string;
  idReferencia?: number | null;
  dedupePorDia?: boolean;
}
