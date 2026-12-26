import {
  esValorLikertValido,
  puntajesPorCarrera,
  puntajesPorDimension,
  puntajesPorMateria,
  valorAjustadoLikert,
} from './orientacion-calculo.util';

describe('orientacion-calculo.util', () => {
  it('valor invertido es negativo', () => {
    expect(valorAjustadoLikert(4, true)).toBe(-4);
    expect(valorAjustadoLikert(4, false)).toBe(4);
  });

  it('valida Likert 1-5', () => {
    expect(esValorLikertValido(1)).toBe(true);
    expect(esValorLikertValido(5)).toBe(true);
    expect(esValorLikertValido(0)).toBe(false);
    expect(esValorLikertValido(6)).toBe(false);
  });

  it('puntaje por dimension incompleta es null', () => {
    const dims = puntajesPorDimension(
      [
        { idPregunta: 1, idDimension: 10, esInvertida: false, activa: true },
        { idPregunta: 2, idDimension: 10, esInvertida: false, activa: true },
      ],
      [{ idPregunta: 1, valor: 5 }],
    );
    expect(dims).toHaveLength(1);
    expect(dims[0].completa).toBe(false);
    expect(dims[0].puntaje).toBeNull();
  });

  it('puntaje por dimension completa es media ajustada', () => {
    const dims = puntajesPorDimension(
      [
        { idPregunta: 1, idDimension: 10, esInvertida: false, activa: true },
        { idPregunta: 2, idDimension: 10, esInvertida: true, activa: true },
      ],
      [
        { idPregunta: 1, valor: 4 },
        { idPregunta: 2, valor: 2 },
      ],
    );
    expect(dims[0].completa).toBe(true);
    expect(dims[0].puntaje).toBe((4 + -2) / 2);
  });

  it('materia y carrera ponderan OTORGA/ASOCIA', () => {
    const dimensiones = puntajesPorDimension(
      [
        { idPregunta: 1, idDimension: 1, esInvertida: false, activa: true },
        { idPregunta: 2, idDimension: 2, esInvertida: false, activa: true },
      ],
      [
        { idPregunta: 1, valor: 4 },
        { idPregunta: 2, valor: 2 },
      ],
    );
    const materias = puntajesPorMateria(dimensiones, [
      { idDimension: 1, idMateria: 100, peso: 100 },
    ]);
    expect(materias[0].puntaje).toBe(4);

    const carreras = puntajesPorCarrera(
      dimensiones,
      [
        { idDimension: 1, idCarrera: 5, peso: 50 },
        { idDimension: 2, idCarrera: 5, peso: 50 },
      ],
      5,
    );
    expect(carreras[0].id).toBe(5);
    expect(carreras[0].puntaje).toBe(4 * 0.5 + 2 * 0.5);
  });
});
