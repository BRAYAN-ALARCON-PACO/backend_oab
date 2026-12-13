import { carreraPublico } from '../../carrera/dto/carrera-publico';
import { Carrera } from '../../carrera/entities/carrera.entity';
import { dimensionPublico } from '../../dimension/dto/dimension-publico';
import { Dimension } from '../../dimension/entities/dimension.entity';
import { Asocia } from '../entities/asocia.entity';

export const RELACIONES_ASOCIA = {
  dimension: { test: true },
  carrera: true,
} as const;

export function asociaPublico(registro: Asocia) {
  return {
    idDimension: registro.idDimension,
    idCarrera: registro.idCarrera,
    peso: registro.peso,
    ...(registro.dimension
      ? { dimension: dimensionPublico(registro.dimension as Dimension) }
      : {}),
    ...(registro.carrera
      ? { carrera: carreraPublico(registro.carrera as Carrera) }
      : {}),
  };
}