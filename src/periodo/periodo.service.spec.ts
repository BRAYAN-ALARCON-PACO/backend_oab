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

  it('elige trimestre cuyo rango contiene hoy', async () => {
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
  });

  it('sin rango vigente usa trimestre con estado true', async () => {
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
  });

  it('devuelve trimestre null si no hay candidato', async () => {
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
  });
});
