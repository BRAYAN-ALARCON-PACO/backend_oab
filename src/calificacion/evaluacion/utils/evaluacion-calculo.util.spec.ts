import {
  aporteCategoria,
  notaTrimestreMateria,
  promedioGeneralNotasTrimestre,
} from './evaluacion-calculo.util';

describe('evaluacion-calculo.util', () => {
  describe('aporteCategoria', () => {
    it('suma aportes cuando el peso evaluado no supera el tope de la categoría', () => {
      const aporte = aporteCategoria({
        puntajeMax: 45,
        actividades: [{ puntajeMax: 45, pesoPorcentaje: 45, nota: 36 }],
      });
      expect(aporte).toBe(36);
    });

    it('normaliza cuando el peso evaluado supera puntajeMax de la categoría', () => {
      const aporte = aporteCategoria({
        puntajeMax: 10,
        actividades: [
          { puntajeMax: 10, pesoPorcentaje: 8, nota: 10 },
          { puntajeMax: 10, pesoPorcentaje: 8, nota: 5 },
        ],
      });
      expect(aporte).toBe(7.5);
    });

    it('devuelve 0 sin actividades evaluadas', () => {
      expect(
        aporteCategoria({
          puntajeMax: 40,
          actividades: [{ puntajeMax: 40, pesoPorcentaje: 40, nota: null }],
        }),
      ).toBe(0);
    });
  });

  describe('notaTrimestreMateria', () => {
    it('suma aportes de todas las categorías', () => {
      const nota = notaTrimestreMateria([
        {
          puntajeMax: 10,
          actividades: [{ puntajeMax: 10, pesoPorcentaje: 10, nota: 8 }],
        },
        {
          puntajeMax: 45,
          actividades: [{ puntajeMax: 45, pesoPorcentaje: 45, nota: 40 }],
        },
      ]);
      expect(nota).toBe(48);
    });
  });

  describe('promedioGeneralNotasTrimestre', () => {
    it('promedia notas de materias con evaluación', () => {
      expect(promedioGeneralNotasTrimestre([80, 60])).toBe(70);
    });

    it('devuelve null sin materias', () => {
      expect(promedioGeneralNotasTrimestre([])).toBeNull();
    });
  });
});
