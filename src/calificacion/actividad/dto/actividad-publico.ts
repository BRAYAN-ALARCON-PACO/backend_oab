import { Materia } from '../../../estructura/materia/entities/materia.entity';
import { materiaPublico } from '../../../estructura/materia/dto/materia-publico';
import { Paralelo } from '../../../estructura/paralelo/entities/paralelo.entity';
import { paraleloPublico } from '../../../estructura/paralelo/dto/paralelo-publico';
import { Trimestre } from '../../../estructura/trimestre/entities/trimestre.entity';
import { trimestrePublico } from '../../../estructura/trimestre/dto/trimestre-publico';
import { Docente } from '../../../usuario/docente/entities/docente.entity';
import { perfilDocente } from '../../../usuario/usuario-publico';
import { Categoria } from '../../categoria/entities/categoria.entity';
import { categoriaPublico } from '../../categoria/dto/categoria-publico';
import { Actividad } from '../entities/actividad.entity';

export const RELACIONES_ACTIVIDAD = {
  materia: true,
  docente: { usuario: { rol: true } },
  trimestre: true,
  categoria: true,
  paralelo: { grado: { nivel: true } },
} as const;

export function actividadPublico(actividad: Actividad) {
  return {
    idActividad: actividad.idActividad,
    descripcion: actividad.descripcion,
    prioridad: actividad.prioridad,
    puntajeMax: Number(actividad.puntajeMax),
    pesoPorcentaje: Number(actividad.pesoPorcentaje),
    fecha: actividad.fecha,
    idMateria: actividad.idMateria,
    idUsuarioDocente: actividad.idUsuarioDocente,
    idTrimestre: actividad.idTrimestre,
    idCategoria: actividad.idCategoria,
    idGrado: actividad.idGrado,
    idParalelo: actividad.idParalelo,
    ...(actividad.materia
      ? { materia: materiaPublico(actividad.materia as Materia) }
      : {}),
    ...(actividad.docente?.usuario
      ? { docente: perfilDocente(actividad.docente as Docente) }
      : {}),
    ...(actividad.trimestre
      ? { trimestre: trimestrePublico(actividad.trimestre as Trimestre) }
      : {}),
    ...(actividad.categoria
      ? { categoria: categoriaPublico(actividad.categoria as Categoria) }
      : {}),
    ...(actividad.paralelo
      ? { paralelo: paraleloPublico(actividad.paralelo as Paralelo) }
      : {}),
  };
}