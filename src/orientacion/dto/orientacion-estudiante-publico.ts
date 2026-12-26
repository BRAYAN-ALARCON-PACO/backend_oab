import { Carrera } from '../carrera/entities/carrera.entity';
import { Dimension } from '../dimension/entities/dimension.entity';
import { Pregunta } from '../pregunta/entities/pregunta.entity';
import { Test } from '../test/entities/test.entity';
import { testPublico } from '../test/dto/test-publico';
import type { PuntajeDimension } from '../utils/orientacion-calculo.util';
import { Materia } from '../../estructura/materia/entities/materia.entity';

export type CatalogoOrientacionEstudiante = ReturnType<
  typeof catalogoOrientacionEstudiante
>;

export function catalogoOrientacionEstudiante(
  tests: Test[],
  preguntasPorDimension: Map<number, Pregunta[]>,
) {
  const testsOrdenados = [...tests].sort((a, b) => a.idTest - b.idTest);
  return {
    tests: testsOrdenados.map((test) => ({
      ...testPublico(test),
      dimensiones: [...(test.dimensiones ?? [])]
        .sort((a, b) => a.idDimension - b.idDimension)
        .map((dimension) =>
          dimensionCatalogo(dimension, preguntasPorDimension),
        ),
    })),
  };
}

function dimensionCatalogo(
  dimension: Dimension,
  preguntasPorDimension: Map<number, Pregunta[]>,
) {
  const preguntas = (preguntasPorDimension.get(dimension.idDimension) ?? [])
    .filter((p) => p.activa)
    .sort((a, b) => a.orden - b.orden)
    .map((p) => ({
      idPregunta: p.idPregunta,
      enunciado: p.enunciado,
      esInvertida: p.esInvertida,
      orden: p.orden,
      idDimension: p.idDimension,
    }));
  return {
    idDimension: dimension.idDimension,
    codigo: dimension.codigo,
    nombre: dimension.nombre,
    descripcion: dimension.descripcion,
    idTest: dimension.idTest,
    preguntas,
  };
}

export function misRespuestasOrientacionEstudiante(
  items: Array<{ idPregunta: number; valor: number }>,
) {
  return {
    items: items.map((i) => ({
      idPregunta: i.idPregunta,
      valor: i.valor,
    })),
  };
}

export function resultadosOrientacionEstudiante(input: {
  dimensiones: Array<
    PuntajeDimension & {
      codigo: string;
      nombre: string;
      idTest: number;
      nombreTest: string;
    }
  >;
  materias: Array<{ idMateria: number; puntaje: number; nombre: string }>;
  carreras: Array<{
    idCarrera: number;
    puntaje: number;
    nombre: string;
    descripcion: string | null;
  }>;
  progreso: Array<{
    idTest: number;
    nombreTest: string;
    total: number;
    respondidas: number;
    porcentaje: number;
  }>;
}) {
  return input;
}

export function mapaNombresMateria(
  materias: Materia[],
): Map<number, { nombre: string }> {
  const mapa = new Map<number, { nombre: string }>();
  for (const m of materias) {
    mapa.set(m.idMateria, { nombre: m.nombre });
  }
  return mapa;
}

export function mapaNombresCarrera(
  carreras: Carrera[],
): Map<number, { nombre: string; descripcion: string | null }> {
  const mapa = new Map<
    number,
    { nombre: string; descripcion: string | null }
  >();
  for (const c of carreras) {
    mapa.set(c.idCarrera, {
      nombre: c.nombre,
      descripcion: c.descripcion,
    });
  }
  return mapa;
}
