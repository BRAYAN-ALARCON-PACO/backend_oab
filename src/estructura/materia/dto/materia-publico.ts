import { Materia } from '../entities/materia.entity';

export function materiaPublico(materia: Materia) {
  return {
    idMateria: materia.idMateria,
    nombre: materia.nombre,
    descripcion: materia.descripcion,
    cargaHoraria: materia.cargaHoraria,
  };
}
