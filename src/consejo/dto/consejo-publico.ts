import { docenteNombreTutor } from '../../asignacion/dicta/dto/dicta-tutor-publico';
import { ConsejoDetalle } from '../entities/consejo-detalle.entity';
import { ConsejoReporte } from '../entities/consejo-reporte.entity';

export function consejoReportePublico(reporte: ConsejoReporte) {
  return {
    idConsejoReporte: reporte.idConsejoReporte,
    fechaGeneracion: reporte.fechaGeneracion,
    gestion: reporte.gestion,
    visibleDocentes: reporte.visibleDocentes,
    idTrimestre: reporte.idTrimestre,
    idUsuarioAdministrador: reporte.idUsuarioAdministrador,
    ocultoAt: reporte.ocultoAt?.toISOString() ?? null,
    ...(reporte.trimestre
      ? {
          trimestre: {
            idTrimestre: reporte.trimestre.idTrimestre,
            numero: reporte.trimestre.numero,
            fechaIni: reporte.trimestre.fechaIni,
            fechaFin: reporte.trimestre.fechaFin,
          },
        }
      : {}),
  };
}

export function consejoDetallePublico(detalle: ConsejoDetalle) {
  const estudiante = detalle.inscripcion?.estudiante?.usuario;
  return {
    idConsejoDetalle: detalle.idConsejoDetalle,
    idConsejoReporte: detalle.idConsejoReporte,
    idInscripcion: detalle.idInscripcion,
    idMateria: detalle.idMateria,
    promedioMateria: Number(detalle.promedioMateria),
    idUsuarioDocente: detalle.idUsuarioDocente,
    materia: detalle.materia
      ? { idMateria: detalle.materia.idMateria, nombre: detalle.materia.nombre }
      : null,
    estudiante: estudiante
      ? {
          nombre: estudiante.nombre,
          paterno: estudiante.paterno,
          materno: estudiante.materno ?? '',
        }
      : null,
    curso:
      detalle.inscripcion != null
        ? {
            idGrado: detalle.inscripcion.idGrado,
            idParalelo: detalle.inscripcion.idParalelo,
            grado: detalle.inscripcion.paralelo?.grado?.nombre ?? '',
            paralelo: detalle.inscripcion.paralelo?.nombre ?? '',
          }
        : null,
    ...(detalle.docente
      ? { docenteMateria: docenteNombreTutor(detalle.docente) }
      : {}),
  };
}

export const RELACIONES_CONSEJO_DETALLE = {
  inscripcion: { estudiante: { usuario: true }, paralelo: { grado: true } },
  materia: true,
  docente: { usuario: true },
} as const;

export const RELACIONES_CONSEJO_REPORTE = {
  trimestre: true,
  detalles: RELACIONES_CONSEJO_DETALLE,
} as const;
