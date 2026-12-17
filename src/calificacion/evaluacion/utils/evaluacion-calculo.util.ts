export type ActividadCalculoNota = {
  puntajeMax: number;
  pesoPorcentaje: number;
  nota: number | null;
};

export type CategoriaCalculoNota = {
  puntajeMax: number;
  actividades: ActividadCalculoNota[];
};

export function redondearDosDecimales(valor: number): number {
  return Math.round(valor * 100) / 100;
}

/**
 * Aporte de una categoría (Ser/Saber/Hacer/Autoevaluación) acotado a puntajeMax.
 * Solo cuenta actividades con nota registrada.
 */
export function aporteCategoria(categoria: CategoriaCalculoNota): number {
  const evaluadas = categoria.actividades.filter((item) => item.nota != null);
  if (!evaluadas.length) {
    return 0;
  }

  let sumaAporte = 0;
  let pesoEvaluado = 0;
  for (const actividad of evaluadas) {
    const maximo = actividad.puntajeMax;
    if (!maximo || maximo <= 0) {
      continue;
    }
    sumaAporte += (actividad.nota! / maximo) * actividad.pesoPorcentaje;
    pesoEvaluado += actividad.pesoPorcentaje;
  }
  if (pesoEvaluado <= 0) {
    return 0;
  }

  const tope = categoria.puntajeMax;
  if (pesoEvaluado <= tope) {
    return redondearDosDecimales(sumaAporte);
  }
  return redondearDosDecimales((sumaAporte / pesoEvaluado) * tope);
}

export function notaTrimestreMateria(
  categorias: CategoriaCalculoNota[],
): number {
  const total = categorias.reduce(
    (acc, categoria) => acc + aporteCategoria(categoria),
    0,
  );
  return redondearDosDecimales(total);
}

export function promedioGeneralNotasTrimestre(
  notasMateria: number[],
): number | null {
  if (!notasMateria.length) {
    return null;
  }
  const suma = notasMateria.reduce((acc, nota) => acc + nota, 0);
  return redondearDosDecimales(suma / notasMateria.length);
}
