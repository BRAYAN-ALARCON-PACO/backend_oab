import { EstadoAsistencia } from '../enums/estado-asistencia.enum';
import { normalizarEstadoAsistencia } from './normalizar-estado-asistencia.util';

describe('normalizarEstadoAsistencia', () => {
  it('acepta mayúsculas y espacios', () => {
    expect(normalizarEstadoAsistencia(' presente ')).toBe(
      EstadoAsistencia.PRESENTE,
    );
  });

  it('mapea alias conocidos', () => {
    expect(normalizarEstadoAsistencia('ausente')).toBe(EstadoAsistencia.FALTA);
  });

  it('usa permiso vinculado cuando el texto es desconocido', () => {
    expect(normalizarEstadoAsistencia('???', { idPermiso: 9 })).toBe(
      EstadoAsistencia.PERMISO,
    );
  });
});
