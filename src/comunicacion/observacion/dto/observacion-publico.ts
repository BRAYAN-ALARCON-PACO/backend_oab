import { materiaPublico } from '../../../estructura/materia/dto/materia-publico';
import {
  perfilDocente,
  perfilEstudiante,
} from '../../../usuario/usuario-publico';
import { Observacion } from '../entities/observacion.entity';

export const RELACIONES_OBSERVACION = {
  estudiante: { usuario: { rol: true } },
  docente: { usuario: { rol: true } },
  materia: true,
} as const;

export function observacionPublico(observacion: Observacion) {
  return {
    idObservacion: observacion.idObservacion,
    descripcion: observacion.descripcion,
    motivo: observacion.motivo,
    tipo: observacion.tipo,
    fecha: observacion.fecha,
    idUsuarioEstudiante: observacion.idUsuarioEstudiante,
    idUsuarioDocente: observacion.idUsuarioDocente,
    idMateria: observacion.idMateria,
    ...(observacion.estudiante?.usuario
      ? {
          estudiante: perfilEstudiante(observacion.estudiante),
        }
      : {}),
    ...(observacion.docente?.usuario
      ? { docente: perfilDocente(observacion.docente) }
      : {}),
    ...(observacion.materia
      ? { materia: materiaPublico(observacion.materia) }
      : {}),
  };
}
