import { EstadoAsistencia } from '../enums/estado-asistencia.enum';
import {
  filtrarRegistrosEnRango,
  mapRegistrosAsistenciaNormalizados,
  resumenesAsistenciaPorTrimestre,
} from './asistencia-gestion.util';

describe('asistencia-gestion.util', () => {
  it('normaliza estados antes de resumir', () => {
    const resumen = mapRegistrosAsistenciaNormalizados([
      {
        fecha: '2026-03-10',
        estado: 'presente' as EstadoAsistencia,
        idPermiso: null,
      } as never,
    ]);
    expect(resumen[0].estado).toBe(EstadoAsistencia.PRESENTE);
  });

  it('resume por trimestre en el rango de gestión', () => {
    const registros = filtrarRegistrosEnRango(
      [
        { fecha: '2026-03-10', estado: EstadoAsistencia.PRESENTE },
        { fecha: '2026-06-20', estado: EstadoAsistencia.FALTA },
      ],
      '2026-02-01',
      '2026-08-31',
    );
    const porTri = resumenesAsistenciaPorTrimestre(registros, [
      {
        idTrimestre: 1,
        numero: 1,
        fechaIni: '2026-02-01',
        fechaFin: '2026-05-31',
        estado: false,
      },
      {
        idTrimestre: 2,
        numero: 2,
        fechaIni: '2026-06-01',
        fechaFin: '2026-08-31',
        estado: true,
      },
    ]);
    expect(porTri[0].presentes).toBe(1);
    expect(porTri[1].faltas).toBe(1);
  });
});
