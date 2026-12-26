import { TipoNotificacion } from '../enums/tipo-notificacion.enum';

export interface CrearNotificacionInterna {
  tipo: TipoNotificacion;
  titulo: string;
  mensaje: string;
  idReferencia?: number | null;
  dedupePorDia?: boolean;
  /** YYYY-MM-DD; solo uso interno (scripts). Por defecto hoy en La Paz. */
  fecha?: string;
  esLeida?: boolean;
}
