import { materiaPublico } from '../../../estructura/materia/dto/materia-publico';
import { Materia } from '../../../estructura/materia/entities/materia.entity';
import { dimensionPublico } from '../../dimension/dto/dimension-publico';
import { Dimension } from '../../dimension/entities/dimension.entity';
import { Otorga } from '../entities/otorga.entity';

export const RELACIONES_OTORGA = {
  dimension: { test: true },
  materia: true,
} as const;

export function otorgaPublico(registro: Otorga) {
  return {
    idDimension: registro.idDimension,
    idMateria: registro.idMateria,
    peso: registro.peso,
    ...(registro.dimension
      ? { dimension: dimensionPublico(registro.dimension as Dimension) }
      : {}),
    ...(registro.materia
      ? { materia: materiaPublico(registro.materia as Materia) }
      : {}),
  };
}