import { Inscripcion } from '../../../inscripcion/entities/inscripcion.entity';
import { inscripcionPublico } from '../../../inscripcion/dto/inscripcion-publico';
import { Actividad } from '../../actividad/entities/actividad.entity';
import { actividadPublico } from '../../actividad/dto/actividad-publico';
import { Evaluacion } from '../entities/evaluacion.entity';

export const RELACIONES_EVALUACION = {
  inscripcion: { estudiante: { usuario: { rol: true } }, paralelo: true },
  actividad: {
    materia: true,
    categoria: true,
    trimestre: true,
    paralelo: true,
  },
} as const;

export function evaluacionPublico(evaluacion: Evaluacion) {
  return {
    idEvaluacion: evaluacion.idEvaluacion,
    nota: Number(evaluacion.nota),
    idInscripcion: evaluacion.idInscripcion,
    idActividad: evaluacion.idActividad,
    ...(evaluacion.inscripcion
      ? {
          inscripcion: inscripcionPublico(
            evaluacion.inscripcion as Inscripcion,
          ),
        }
      : {}),
    ...(evaluacion.actividad
      ? { actividad: actividadPublico(evaluacion.actividad as Actividad) }
      : {}),
  };
}