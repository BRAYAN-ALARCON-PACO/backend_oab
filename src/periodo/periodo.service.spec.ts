import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Trimestre } from '../estructura/trimestre/entities/trimestre.entity';
import { PeriodoService } from './periodo.service';

const fechaHoy = jest.fn(() => '2026-05-15');
const anioActual = jest.fn(() => 2026);

jest.mock('../common/utils/fecha-la-paz.util', () => ({
  anioActualEnZonaLaPaz: (...args: unknown[]) => anioActual(...args),
  fechaCadenaHoyEnZonaLaPaz: (...args: unknown[]) => fechaHoy(...args),
  anioDeCadenaFecha: (f: string) => Number(f.slice(0, 4)),
}));

describe('PeriodoService', () => {
  let service: PeriodoService;
  const trimestreRepo = {
    find: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    anioActual.mockReturnValue(2026);
    const module = await Test.createTestingModule({
      providers: [
        PeriodoService,
        { provide: getRepositoryToken(Trimestre), useValue: trimestreRepo },
      ],
    }).compile();
    service = module.get(PeriodoService);
  });

  it('elige trimestre cuyo rango contiene hoy y enFechas true', async () => {
    fechaHoy.mockReturnValue('2026-05-15');
    trimestreRepo.find.mockResolvedValue([
      {
        idTrimestre: 1,
        numero: 1,
        fechaIni: '2026-01-01',
        fechaFin: '2026-03-31',
        estado: false,
      },
      {
        idTrimestre: 2,
        numero: 2,
        fechaIni: '2026-04-01',
        fechaFin: '2026-08-31',
        estado: true,
      },
    ]);

    const res = await service.actual();
    expect(res.gestion).toBe(2026);
    expect(res.trimestre?.idTrimestre).toBe(2);
    expect(res.enFechas).toBe(true);
    expect(res.ultimoTrimestre).toBeNull();
  });

  it('sin rango vigente usa trimestre con estado true y enFechas false', async () => {
    fechaHoy.mockReturnValue('2026-01-10');
    trimestreRepo.find.mockResolvedValue([
      {
        idTrimestre: 3,
        numero: 3,
        fechaIni: '2026-09-01',
        fechaFin: '2026-12-15',
        estado: true,
      },
    ]);

    const res = await service.actual();
    expect(res.trimestre?.idTrimestre).toBe(3);
    expect(res.enFechas).toBe(false);
    expect(res.ultimoTrimestre).toBeNull();
  });

  it('devuelve trimestre null y ultimoTrimestre si no hay candidato activo', async () => {
    fechaHoy.mockReturnValue('2026-06-01');
    trimestreRepo.find.mockResolvedValue([
      {
        idTrimestre: 1,
        numero: 1,
        fechaIni: '2026-01-01',
        fechaFin: '2026-03-31',
        estado: false,
      },
      {
        idTrimestre: 2,
        numero: 2,
        fechaIni: '2026-04-01',
        fechaFin: '2026-05-20',
        estado: false,
      },
    ]);

    const res = await service.actual();
    expect(res.trimestre).toBeNull();
    expect(res.enFechas).toBe(false);
    expect(res.ultimoTrimestre).toEqual({
      numero: 2,
      fechaIni: '2026-04-01',
      fechaFin: '2026-05-20',
    });
  });

  it('trimestre null sin historial en gestion devuelve ultimoTrimestre null', async () => {
    fechaHoy.mockReturnValue('2026-06-01');
    trimestreRepo.find.mockResolvedValue([
      {
        idTrimestre: 9,
        numero: 1,
        fechaIni: '2025-01-01',
        fechaFin: '2025-03-31',
        estado: false,
      },
    ]);

    const res = await service.actual();
    expect(res.trimestre).toBeNull();
    expect(res.ultimoTrimestre).toBeNull();
  });
});
