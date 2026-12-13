import { testPublico } from '../../test/dto/test-publico';
import { Test } from '../../test/entities/test.entity';
import { Dimension } from '../entities/dimension.entity';

export const RELACIONES_DIMENSION = {
  test: true,
} as const;

export function dimensionPublico(dimension: Dimension) {
  return {
    idDimension: dimension.idDimension,
    descripcion: dimension.descripcion,
    codigo: dimension.codigo,
    nombre: dimension.nombre,
    idTest: dimension.idTest,
    ...(dimension.test ? { test: testPublico(dimension.test as Test) } : {}),
  };
}