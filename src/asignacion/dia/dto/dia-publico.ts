import { Dia } from '../entities/dia.entity';

export function diaPublico(dia: Dia) {
  return {
    idDia: dia.idDia,
    nombre: dia.nombre,
  };
}
