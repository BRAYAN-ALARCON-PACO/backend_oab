import { Inscripcion } from '../../../inscripcion/entities/inscripcion.entity';
import { inscripcionPublico } from '../../../inscripcion/dto/inscripcion-publico';
import { Docente } from '../../../usuario/docente/entities/docente.entity';
import { perfilDocente } from '../../../usuario/usuario-publico';
import { Citacion } from '../entities/citacion.entity';

export const RELACIONES_CITACION = {
  inscripcion: {
    estudiante: { usuario: { rol: true } },
    paralelo: { grado: { nivel: true } },
  },
  docente: { usuario: { rol: true } },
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
    idUsuarioDocente: citacion.idUsuarioDocente,
    ...(citacion.inscripcion
      ? {
          inscripcion: inscripcionPublico(citacion.inscripcion as Inscripcion),
        }
      : {}),
    ...(citacion.docente?.usuario
      ? { docente: perfilDocente(citacion.docente as Docente) }
      : {}),
  };
}