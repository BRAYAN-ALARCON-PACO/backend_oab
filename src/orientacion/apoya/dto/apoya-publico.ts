import { dimensionPublico } from '../../dimension/dto/dimension-publico';
import { Dimension } from '../../dimension/entities/dimension.entity';
import { Apoya } from '../entities/apoya.entity';

export const RELACIONES_APOYA = {
  dimensionHexaco: { test: true },
  dimensionRiasec: { test: true },
} as const;

export function apoyaPublico(registro: Apoya) {
  return {
    idDimensionHexaco: registro.idDimensionHexaco,
    idDimensionRiasec: registro.idDimensionRiasec,
    peso: registro.peso,
    ...(registro.dimensionHexaco
      ? {
          dimensionHexaco: dimensionPublico(
            registro.dimensionHexaco as Dimension,
          ),
        }
      : {}),
    ...(registro.dimensionRiasec
      ? {
          dimensionRiasec: dimensionPublico(
            registro.dimensionRiasec as Dimension,
          ),
        }
      : {}),
  };
}