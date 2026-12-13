import { Dimension } from '../../dimension/entities/dimension.entity';
import { dimensionPublico } from '../../dimension/dto/dimension-publico';
import { Pregunta } from '../entities/pregunta.entity';

export const RELACIONES_PREGUNTA = {
  dimension: { test: true },
} as const;

export function preguntaPublico(pregunta: Pregunta) {
  return {
    idPregunta: pregunta.idPregunta,
    enunciado: pregunta.enunciado,
    esInvertida: pregunta.esInvertida,
    orden: pregunta.orden,
    activa: pregunta.activa,
    idDimension: pregunta.idDimension,
    ...(pregunta.dimension
      ? { dimension: dimensionPublico(pregunta.dimension as Dimension) }
      : {}),
  };
}