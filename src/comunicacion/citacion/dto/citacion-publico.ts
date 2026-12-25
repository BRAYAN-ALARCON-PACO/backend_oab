import { inscripcionPublico } from '../../../inscripcion/dto/inscripcion-publico';
import { Citacion } from '../entities/citacion.entity';

export const RELACIONES_CITACION = {
  inscripcion: {
    estudiante: { usuario: { rol: true } },
    paralelo: { grado: { nivel: true } },
  },
  emisor: { rol: true },
} as const;

export function citacionPublico(citacion: Citacion) {
  return {
    idCitacion: citacion.idCitacion,
    objetivo: citacion.objetivo,
    motivo: citacion.motivo,
    fechaEmision: citacion.fechaEmision,
    fechaCita: citacion.fechaCita,
    estado: citacion.estado,
    idInscripcion: citacion.idInscripcion,
    idUsuarioEmisor: citacion.idUsuarioEmisor,
    idUsuarioDocente: citacion.idUsuarioEmisor,
    ...(citacion.inscripcion
      ? {
          inscripcion: inscripcionPublico(citacion.inscripcion),
        }
      : {}),
    ...(citacion.emisor
      ? {
          nombreEmisor: [
            citacion.emisor.nombre,
            citacion.emisor.paterno,
            citacion.emisor.materno,
          ]
            .filter(Boolean)
            .join(' ')
            .trim(),
        }
      : {}),
  };
}
