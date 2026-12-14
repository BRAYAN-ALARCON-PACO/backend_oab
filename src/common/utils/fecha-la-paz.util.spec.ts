import {
  anioActualEnZonaLaPaz,
  anioDeCadenaFecha,
  anioDeFechaEnZonaLaPaz,
} from './fecha-la-paz.util';

describe('fecha-la-paz.util', () => {
  it('anioDeCadenaFecha extrae el año de YYYY-MM-DD', () => {
    expect(anioDeCadenaFecha('2026-02-03')).toBe(2026);
  });

  it('anioDeFechaEnZonaLaPaz usa America/La_Paz', () => {
    const fecha = new Date('2026-01-01T12:00:00.000Z');
    expect(anioDeFechaEnZonaLaPaz(fecha)).toBe(2026);
  });

  it('anioActualEnZonaLaPaz coincide con anioDeFechaEnZonaLaPaz sobre now', () => {
    const now = new Date();
    expect(anioActualEnZonaLaPaz(now)).toBe(anioDeFechaEnZonaLaPaz(now));
  });
});
