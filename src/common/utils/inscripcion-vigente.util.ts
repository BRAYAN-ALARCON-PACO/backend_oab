import { FindOptionsRelations, Repository } from 'typeorm';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { anioActualEnZonaLaPaz, anioDeCadenaFecha } from './fecha-la-paz.util';

/**
 * Inscripción activa de la gestión escolar actual (America/La_Paz).
 * Criterio idéntico a SupervisaService / ComunicadoService.
 */
export async function buscarInscripcionVigente(
  repo: Repository<Inscripcion>,
  idUsuarioEstudiante: number,
  relations?: FindOptionsRelations<Inscripcion>,
): Promise<Inscripcion | null> {
  const anioVigente = anioActualEnZonaLaPaz();
  const inscripciones = await repo.find({
    where: { idUsuarioEstudiante, estado: true },
    ...(relations ? { relations } : {}),
    order: { fecha: 'DESC', idInscripcion: 'DESC' },
  });
  for (const inscripcion of inscripciones) {
    if (anioDeCadenaFecha(inscripcion.fecha) === anioVigente) {
      return inscripcion;
    }
  }
  return null;
}
