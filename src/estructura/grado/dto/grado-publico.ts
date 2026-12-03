import { Nivel } from '../../nivel/entities/nivel.entity';
import { nivelResumen } from '../../nivel/dto/nivel-publico';
import { Grado } from '../entities/grado.entity';

export const RELACIONES_GRADO = {
  nivel: true,
} as const;

export function gradoPublico(grado: Grado) {
  return {
    idGrado: grado.idGrado,
    nombre: grado.nombre,
    descripcion: grado.descripcion,
    numero: grado.numero,
    idNivel: grado.idNivel,
    ...(grado.nivel ? { nivel: nivelResumen(grado.nivel as Nivel) } : {}),
  };
}