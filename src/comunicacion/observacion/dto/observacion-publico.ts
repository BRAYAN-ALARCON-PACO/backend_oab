import { Materia } from '../../../estructura/materia/entities/materia.entity';
import { materiaPublico } from '../../../estructura/materia/dto/materia-publico';
import { Docente } from '../../../usuario/docente/entities/docente.entity';
import { Estudiante } from '../../../usuario/estudiante/entities/estudiante.entity';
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
          estudiante: perfilEstudiante(observacion.estudiante as Estudiante),
        }
      : {}),
    ...(observacion.docente?.usuario
      ? { docente: perfilDocente(observacion.docente as Docente) }
      : {}),
    ...(observacion.materia
      ? { materia: materiaPublico(observacion.materia as Materia) }
      : {}),
  };
}