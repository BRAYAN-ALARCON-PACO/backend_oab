import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { EvaluacionService } from '../../calificacion/evaluacion/evaluacion.service';
import { Trimestre } from '../../estructura/trimestre/entities/trimestre.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { EstadoInscripcion } from '../../inscripcion/enums/estado-inscripcion.enum';
import { NOTIFICACION_EVENTOS } from '../../aviso/notificacion/notificacion.events';
import {
  AlertaGeneracionAutomaticaService,
  MOTIVO_AUTO_PREFIJO,
} from './alerta-generacion-automatica.service';
import { Alerta } from './entities/alerta.entity';

jest.mock('../../common/utils/fecha-la-paz.util', () => ({
  fechaCadenaHoyEnZonaLaPaz: () => '2025-06-15',
  anioActualEnZonaLaPaz: () => 2025,
}));

describe('AlertaGeneracionAutomaticaService', () => {
  let service: AlertaGeneracionAutomaticaService;
  let evaluacion: {
    resumenNotasInscripcionTrimestre: jest.Mock;
    detalleNotasTrimestreInscripcion: jest.Mock;
  };
  let alertaRepo: {
    find: jest.Mock;
    save: jest.Mock;
    create: jest.Mock;
  };
  let eventEmitter: { emit: jest.Mock };

  const trimestre = {
    idTrimestre: 1,
    fechaIni: '2025-01-01',
    fechaFin: '2025-12-31',
    estado: true,
  };

  const inscripcionBase = {
    idInscripcion: 1,
    idGrado: 1,
    idParalelo: 1,
    estado: EstadoInscripcion.ACTIVA,
    fecha: '2025-03-01',
  };

  beforeEach(async () => {
    evaluacion = {
      resumenNotasInscripcionTrimestre: jest.fn(),
      detalleNotasTrimestreInscripcion: jest.fn().mockResolvedValue({
        materias: [],
      }),
    };
    alertaRepo = {
      find: jest.fn().mockResolvedValue([]),
      save: jest.fn((a: Alerta) => ({ ...a, idAlerta: 100 })),
      create: jest.fn((d: Partial<Alerta>) => d as Alerta),
    };
    eventEmitter = { emit: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AlertaGeneracionAutomaticaService,
        {
          provide: ConfigService,
          useValue: {
            get: (key: string) => {
              if (key === 'ALERTA_UMBRAL_CRITICO') return 40;
              if (key === 'ALERTA_MARGEN_PRECAUCION') return 10;
              if (key === 'ALERTA_TOPE_PRECAUCION') return 4;
              return undefined;
            },
          },
        },
        { provide: EvaluacionService, useValue: evaluacion },
        { provide: EventEmitter2, useValue: eventEmitter },
        { provide: getRepositoryToken(Alerta), useValue: alertaRepo },
        {
          provide: getRepositoryToken(Inscripcion),
          useValue: {
            find: jest.fn().mockResolvedValue([inscripcionBase]),
          },
        },
        {
          provide: getRepositoryToken(Trimestre),
          useValue: { find: jest.fn().mockResolvedValue([trimestre]) },
        },
      ],
    }).compile();

    service = module.get(AlertaGeneracionAutomaticaService);
  });

  it('crea nivel 4 cuando promedio <= umbral', async () => {
    evaluacion.resumenNotasInscripcionTrimestre.mockResolvedValue({
      promedioGeneral: 38,
    });

    const res = await service.generar();
    expect(res.creadas).toBe(1);
    expect(alertaRepo.save).toHaveBeenCalled();
    const calls = alertaRepo.save.mock.calls as Array<[Alerta]>;
    const guardada = calls[0]?.[0];
    expect(guardada?.nivel).toBe(4);
    expect(guardada?.motivo).toContain(MOTIVO_AUTO_PREFIJO);
    expect(eventEmitter.emit).toHaveBeenCalledWith(
      NOTIFICACION_EVENTOS.ALERTA_GENERADA,
      expect.objectContaining({ idInscripcion: 1 }),
    );
  });

  it('no emite si alerta auto ya tiene fecha de hoy', async () => {
    evaluacion.resumenNotasInscripcionTrimestre.mockResolvedValue({
      promedioGeneral: 35,
    });
    alertaRepo.find.mockResolvedValue([
      {
        idAlerta: 5,
        idInscripcion: 1,
        estado: true,
        fecha: '2025-06-15',
        motivo: `${MOTIVO_AUTO_PREFIJO} previo`,
        nivel: 4,
      },
    ]);

    await service.generar();
    expect(alertaRepo.save).not.toHaveBeenCalled();
    expect(eventEmitter.emit).not.toHaveBeenCalled();
  });

  it('alerta manual activa no impide upsert auto', async () => {
    evaluacion.resumenNotasInscripcionTrimestre.mockResolvedValue({
      promedioGeneral: 35,
    });
    alertaRepo.find.mockResolvedValue([
      {
        idAlerta: 9,
        idInscripcion: 1,
        estado: true,
        fecha: '2025-06-10',
        motivo: 'Alerta manual del docente',
        nivel: 3,
      },
    ]);

    const res = await service.generar();
    expect(res.creadas).toBe(1);
    expect(eventEmitter.emit).toHaveBeenCalled();
  });

  it('nivel 3 solo para los N peores en banda', async () => {
    const banda = [
      { idInscripcion: 1, promedio: 41 },
      { idInscripcion: 2, promedio: 42 },
      { idInscripcion: 3, promedio: 43 },
    ];
    const inscripciones = banda.map((b) => ({
      ...inscripcionBase,
      idInscripcion: b.idInscripcion,
      idParalelo: 2,
    }));
    const saveNivel3 = jest.fn((a: Alerta) => ({
      ...a,
      idAlerta: a.idInscripcion,
    }));

    const module = await Test.createTestingModule({
      providers: [
        AlertaGeneracionAutomaticaService,
        {
          provide: ConfigService,
          useValue: {
            get: (key: string) => {
              if (key === 'ALERTA_UMBRAL_CRITICO') return 40;
              if (key === 'ALERTA_MARGEN_PRECAUCION') return 10;
              if (key === 'ALERTA_TOPE_PRECAUCION') return 2;
              return undefined;
            },
          },
        },
        {
          provide: EvaluacionService,
          useValue: {
            resumenNotasInscripcionTrimestre: jest
              .fn()
              .mockImplementation((idInscripcion: number) => {
                const row = banda.find(
                  (i) => i.idInscripcion === idInscripcion,
                );
                return Promise.resolve({
                  promedioGeneral: row?.promedio ?? null,
                });
              }),
            detalleNotasTrimestreInscripcion: jest
              .fn()
              .mockResolvedValue({ materias: [] }),
          },
        },
        { provide: EventEmitter2, useValue: { emit: jest.fn() } },
        {
          provide: getRepositoryToken(Alerta),
          useValue: {
            find: jest.fn().mockResolvedValue([]),
            save: saveNivel3,
            create: jest.fn((d: Partial<Alerta>) => d as Alerta),
          },
        },
        {
          provide: getRepositoryToken(Inscripcion),
          useValue: { find: jest.fn().mockResolvedValue(inscripciones) },
        },
        {
          provide: getRepositoryToken(Trimestre),
          useValue: { find: jest.fn().mockResolvedValue([trimestre]) },
        },
      ],
    }).compile();

    const svc = module.get(AlertaGeneracionAutomaticaService);
    await svc.generar();

    const niveles = saveNivel3.mock.calls.map((c) => c[0].nivel);
    expect(niveles).toEqual([3, 3]);
    const ids = saveNivel3.mock.calls.map((c) => c[0].idInscripcion);
    expect(ids).toEqual([1, 2]);
  });
});
