export const ESCALA_LIKERT_MIN = 1;
export const ESCALA_LIKERT_MAX = 5;

export type PreguntaCalculo = {
  idPregunta: number;
  idDimension: number;
  esInvertida: boolean;
  activa: boolean;
};

export type RespuestaCalculo = {
  idPregunta: number;
  valor: number;
};

export type VinculoPeso = {
  idDimension: number;
  peso: number;
};

export type PuntajeDimension = {
  idDimension: number;
  puntaje: number | null;
  completa: boolean;
  preguntasActivas: number;
  preguntasRespondidas: number;
};

export type PuntajeAgregado = {
  id: number;
  puntaje: number;
};

/**
 * Likert 1–5: ítems invertidos se almacenan con signo negativo en el valor ajustado.
 */
export function valorAjustadoLikert(
  valor: number,
  esInvertida: boolean,
): number {
  if (esInvertida) {
    return -Math.abs(valor);
  }
  return valor;
}

export function esValorLikertValido(valor: number): boolean {
  return (
    Number.isInteger(valor) &&
    valor >= ESCALA_LIKERT_MIN &&
    valor <= ESCALA_LIKERT_MAX
  );
}

export function puntajesPorDimension(
  preguntas: PreguntaCalculo[],
  respuestas: RespuestaCalculo[],
): PuntajeDimension[] {
  const respuestaPorPregunta = new Map(
    respuestas.map((r) => [r.idPregunta, r.valor]),
  );
  const porDimension = new Map<number, PreguntaCalculo[]>();
  for (const p of preguntas) {
    if (!p.activa) continue;
    const lista = porDimension.get(p.idDimension) ?? [];
    lista.push(p);
    porDimension.set(p.idDimension, lista);
  }

  const resultado: PuntajeDimension[] = [];
  for (const [idDimension, lista] of porDimension) {
    const preguntasActivas = lista.length;
    let preguntasRespondidas = 0;
    const valoresAjustados: number[] = [];
    for (const pregunta of lista) {
      const valor = respuestaPorPregunta.get(pregunta.idPregunta);
      if (valor === undefined) continue;
      preguntasRespondidas += 1;
      valoresAjustados.push(
        valorAjustadoLikert(valor, pregunta.esInvertida),
      );
    }
    const completa = preguntasRespondidas === preguntasActivas && preguntasActivas > 0;
    const puntaje =
      completa && valoresAjustados.length
        ? valoresAjustados.reduce((a, b) => a + b, 0) / valoresAjustados.length
        : null;
    resultado.push({
      idDimension,
      puntaje,
      completa,
      preguntasActivas,
      preguntasRespondidas,
    });
  }
  return resultado.sort((a, b) => a.idDimension - b.idDimension);
}

function mapaPuntajesCompletos(
  dimensiones: PuntajeDimension[],
): Map<number, number> {
  const mapa = new Map<number, number>();
  for (const d of dimensiones) {
    if (d.completa && d.puntaje != null) {
      mapa.set(d.idDimension, d.puntaje);
    }
  }
  return mapa;
}

export function puntajesPorMateria(
  dimensiones: PuntajeDimension[],
  otorgas: Array<VinculoPeso & { idMateria: number }>,
): PuntajeAgregado[] {
  const puntajeDim = mapaPuntajesCompletos(dimensiones);
  const porMateria = new Map<number, number>();
  for (const o of otorgas) {
    const pd = puntajeDim.get(o.idDimension);
    if (pd === undefined) continue;
    const actual = porMateria.get(o.idMateria) ?? 0;
    porMateria.set(o.idMateria, actual + pd * (o.peso / 100));
  }
  return [...porMateria.entries()]
    .map(([id, puntaje]) => ({ id, puntaje }))
    .sort((a, b) => b.puntaje - a.puntaje);
}

export function puntajesPorCarrera(
  dimensiones: PuntajeDimension[],
  asocias: Array<VinculoPeso & { idCarrera: number }>,
  topN = 10,
): PuntajeAgregado[] {
  const puntajeDim = mapaPuntajesCompletos(dimensiones);
  const porCarrera = new Map<number, number>();
  for (const a of asocias) {
    const pd = puntajeDim.get(a.idDimension);
    if (pd === undefined) continue;
    const actual = porCarrera.get(a.idCarrera) ?? 0;
    porCarrera.set(a.idCarrera, actual + pd * (a.peso / 100));
  }
  return [...porCarrera.entries()]
    .map(([id, puntaje]) => ({ id, puntaje }))
    .sort((a, b) => b.puntaje - a.puntaje)
    .slice(0, topN);
}

export function progresoPorTest(
  preguntas: PreguntaCalculo[],
  respuestas: RespuestaCalculo[],
  idTestPorDimension: Map<number, number>,
): Array<{ idTest: number; total: number; respondidas: number; porcentaje: number }> {
  const respuestaPorPregunta = new Set(respuestas.map((r) => r.idPregunta));
  const porTest = new Map<number, { total: number; respondidas: number }>();

  for (const p of preguntas) {
    if (!p.activa) continue;
    const idTest = idTestPorDimension.get(p.idDimension);
    if (idTest === undefined) continue;
    const slot = porTest.get(idTest) ?? { total: 0, respondidas: 0 };
    slot.total += 1;
    if (respuestaPorPregunta.has(p.idPregunta)) {
      slot.respondidas += 1;
    }
    porTest.set(idTest, slot);
  }

  return [...porTest.entries()]
    .map(([idTest, { total, respondidas }]) => ({
      idTest,
      total,
      respondidas,
      porcentaje: total ? Math.round((respondidas / total) * 1000) / 10 : 0,
    }))
    .sort((a, b) => a.idTest - b.idTest);
}