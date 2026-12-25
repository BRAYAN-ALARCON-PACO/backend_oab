import { FindOptionsRelations, Repository } from 'typeorm';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { EstadoInscripcion } from '../../inscripcion/enums/estado-inscripcion.enum';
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
    where: { idUsuarioEstudiante, estado: EstadoInscripcion.ACTIVA },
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

/**
 * Inscripción activa de una gestión escolar (año calendario America/La_Paz).
 */
export async function buscarInscripcionPorGestion(
  repo: Repository<Inscripcion>,
  idUsuarioEstudiante: number,
  gestion: number,
  relations?: FindOptionsRelations<Inscripcion>,
): Promise<Inscripcion | null> {
  const inscripciones = await repo.find({
    where: { idUsuarioEstudiante, estado: EstadoInscripcion.ACTIVA },
    ...(relations ? { relations } : {}),
    order: { fecha: 'DESC', idInscripcion: 'DESC' },
  });
  for (const inscripcion of inscripciones) {
    if (anioDeCadenaFecha(inscripcion.fecha) === gestion) {
      return inscripcion;
    }
  }
  return null;
}

export async function listarInscripcionesParaleloGestion(
  repo: Repository<Inscripcion>,
  idGrado: number,
  idParalelo: number,
  gestion: number,
  relations?: FindOptionsRelations<Inscripcion>,
): Promise<Inscripcion[]> {
  const inscripciones = await repo.find({
    where: { idGrado, idParalelo, estado: EstadoInscripcion.ACTIVA },
    ...(relations ? { relations } : {}),
    order: { idInscripcion: 'ASC' },
  });
  return inscripciones.filter(
    (item) => anioDeCadenaFecha(item.fecha) === gestion,
  );
}
