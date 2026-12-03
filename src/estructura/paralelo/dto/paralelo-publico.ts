import { Grado } from '../../grado/entities/grado.entity';
import { gradoPublico } from '../../grado/dto/grado-publico';
import { Paralelo } from '../entities/paralelo.entity';

export const RELACIONES_PARALELO = {
  grado: { nivel: true },
} as const;

export function paraleloPublico(paralelo: Paralelo) {
  return {
    idGrado: paralelo.idGrado,
    idParalelo: paralelo.idParalelo,
    nombre: paralelo.nombre,
    descripcion: paralelo.descripcion,
    ...(paralelo.grado ? { grado: gradoPublico(paralelo.grado as Grado) } : {}),
  };
}