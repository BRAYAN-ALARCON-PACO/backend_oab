import { Carrera } from '../entities/carrera.entity';

export function carreraPublico(registro: Carrera) {
  return {
    idCarrera: registro.idCarrera,
    nombre: registro.nombre,
    descripcion: registro.descripcion,
  };
}
