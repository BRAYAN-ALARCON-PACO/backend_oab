import { Nivel } from '../entities/nivel.entity';

export const RELACIONES_NIVEL = {} as const;

export function nivelResumen(nivel: Nivel) {
  return {
    idNivel: nivel.idNivel,
    nombre: nivel.nombre,
    turno: nivel.turno,
    autoridad: nivel.autoridad,
  };
}

export function nivelPublico(nivel: Nivel) {
  return nivelResumen(nivel);
}
