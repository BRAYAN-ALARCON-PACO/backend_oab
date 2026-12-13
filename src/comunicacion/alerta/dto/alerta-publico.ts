import { Inscripcion } from '../../../inscripcion/entities/inscripcion.entity';
import { inscripcionPublico } from '../../../inscripcion/dto/inscripcion-publico';
import { Alerta } from '../entities/alerta.entity';

export const RELACIONES_ALERTA = {
  inscripcion: {
    estudiante: { usuario: { rol: true } },
    paralelo: { grado: { nivel: true } },
  },
} as const;

export function alertaPublico(alerta: Alerta) {
  return {
    idAlerta: alerta.idAlerta,
    nivel: alerta.nivel,
    fecha: alerta.fecha,
    estado: alerta.estado,
    motivo: alerta.motivo,
    idInscripcion: alerta.idInscripcion,
    ...(alerta.inscripcion
      ? { inscripcion: inscripcionPublico(alerta.inscripcion as Inscripcion) }
      : {}),
  };
}