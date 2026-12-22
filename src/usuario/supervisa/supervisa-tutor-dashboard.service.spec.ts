import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Asesora } from '../../asignacion/asesora/entities/asesora.entity';
import { Dicta } from '../../asignacion/dicta/entities/dicta.entity';
import { DictaService } from '../../asignacion/dicta/dicta.service';
import { Comunicado } from '../../aviso/comunicado/entities/comunicado.entity';
import { EvaluacionService } from '../../calificacion/evaluacion/evaluacion.service';
import * as fechaLaPaz from '../../common/utils/fecha-la-paz.util';
import { Alerta } from '../../comunicacion/alerta/entities/alerta.entity';
import { Asistencia } from '../../comunicacion/asistencia/entities/asistencia.entity';
import { EstadoAsistencia } from '../../comunicacion/asistencia/enums/estado-asistencia.enum';
import { Citacion } from '../../comunicacion/citacion/entities/citacion.entity';
import { Observacion } from '../../comunicacion/observacion/entities/observacion.entity';
import { Trimestre } from '../../estructura/trimestre/entities/trimestre.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { SupervisaService } from './supervisa.service';
import { SupervisaTutorDashboardService } from './supervisa-tutor-dashboard.service';

describe('SupervisaTutorDashboardService', () => {
  let service: SupervisaTutorDashboardService;
  let supervisaService: {
    assertTutorSupervisa: jest.Mock;
    estudiantesDeTutor: jest.Mock;
  };
  let dictaService: {
    horarioTutorPorEstudiante: jest.Mock;
    filtrarBloquesDiaActual: jest.Mock;
  };
  let inscripcionRepo: { find: jest.Mock };
  let asistenciaRepo: { find: jest.Mock };
  let trimestreRepo: { find: jest.Mock };

  beforeEach(async () => {
    supervisaService = {
      assertTutorSupervisa: jest.fn(),
      estudiantesDeTutor: jest.fn(),
    };
    dictaService = {
      horarioTutorPorEstudiante: jest.fn(),
      filtrarBloquesDiaActual: jest.fn(),
    };
    inscripcionRepo = { find: jest.fn() };
    asistenciaRepo = { find: jest.fn() };
    trimestreRepo = {
      find: jest.fn().mockResolvedValue([
        {
          idTrimestre: 1,
          numero: 1,
          fechaIni: '2026-02-02',
          fechaFin: '2026-05-08',
          estado: false,
        },
        {
          idTrimestre: 3,
          numero: 3,
          fechaIni: '2026-09-01',
          fechaFin: '2026-12-15',
          estado: true,
        },
      ]),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SupervisaTutorDashboardService,
        { provide: SupervisaService, useValue: supervisaService },
        { provide: DictaService, useValue: dictaService },
        {
          provide: EvaluacionService,
          useValue: {
            promedioGeneralInscripcionTrimestre: jest.fn(),
            resumenNotasInscripcionTrimestre: jest.fn().mockResolvedValue({
              promedioGeneral: null,
              materiasEvaluadas: 0,
            }),
            promediosMensualesInscripcionEnRango: jest
              .fn()
              .mockResolvedValue([]),
          },
        },
        { provide: getRepositoryToken(Inscripcion), useValue: inscripcionRepo },
        { provide: getRepositoryToken(Asistencia), useValue: asistenciaRepo },
        {
          provide: getRepositoryToken(Alerta),
          useValue: { find: jest.fn().mockResolvedValue([]) },
        },
        {
          provide: getRepositoryToken(Citacion),
          useValue: { find: jest.fn().mockResolvedValue([]) },
        },
        {
          provide: getRepositoryToken(Observacion),
          useValue: { find: jest.fn().mockResolvedValue([]) },
        },
        { provide: getRepositoryToken(Trimestre), useValue: trimestreRepo },
        {
          provide: getRepositoryToken(Dicta),
          useValue: { find: jest.fn().mockResolvedValue([]) },
        },
        {
          provide: getRepositoryToken(Comunicado),
          useValue: { find: jest.fn().mockResolvedValue([]) },
        },
        {
          provide: getRepositoryToken(Asesora),
          useValue: { find: jest.fn().mockResolvedValue([]) },
        },
      ],
    }).compile();

    service = module.get<SupervisaTutorDashboardService>(
      SupervisaTutorDashboardService,
    );
    jest.spyOn(fechaLaPaz, 'anioActualEnZonaLaPaz').mockReturnValue(2026);
    jest
      .spyOn(fechaLaPaz, 'fechaCadenaHoyEnZonaLaPaz')
      .mockReturnValue('2026-12-14');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('propaga 404 si el tutor no supervisa', async () => {
    supervisaService.assertTutorSupervisa.mockRejectedValue(
      new NotFoundException('Estudiante no encontrado'),
    );
    await expect(service.resumenDashboard(1, 99)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('consolida resumen con inscripción vigente', async () => {
    supervisaService.assertTutorSupervisa.mockResolvedValue(undefined);
    inscripcionRepo.find.mockResolvedValue([
      {
        idInscripcion: 5,
        fecha: '2026-02-03',
        estado: true,
        idGrado: 6,
        idParalelo: 1,
        idUsuarioEstudiante: 20,
        paralelo: {
          nombre: 'A',
          grado: {
            nombre: '6°',
            nivel: { nombre: 'Secundaria', turno: 'mañana' },
          },
        },
      },
    ]);
    dictaService.horarioTutorPorEstudiante.mockResolvedValue({
      curso: { grado: '6°', paralelo: 'A' },
      bloques: [{ idDia: 1, dia: 'Lunes' }],
    });
    dictaService.filtrarBloquesDiaActual.mockReturnValue([]);
    asistenciaRepo.find.mockResolvedValue([
      { estado: EstadoAsistencia.PRESENTE, fecha: '2026-10-01' },
      { estado: EstadoAsistencia.FALTA, fecha: '2026-10-02' },
    ]);

    const resumen = await service.resumenDashboard(1, 20);
    expect(resumen.curso?.paralelo).toBe('A');
    expect(resumen.resumenAsistencia.total).toBe(2);
    expect(resumen.resumenAsistencia.presentes).toBe(1);
    expect(resumen.horarioHoy).toEqual([]);
  });

  it('panel inicio devuelve un hijo por estudiante supervisado', async () => {
    supervisaService.estudiantesDeTutor.mockResolvedValue([
      {
        idEstudiante: 20,
        nombre: 'Sofía',
        paterno: 'Vega',
        materno: 'Ortiz',
        parentesco: 'Padre',
        esPrincipal: true,
        curso: {
          idGrado: 6,
          idParalelo: 1,
          grado: '6°',
          paralelo: 'A',
          nivel: 'Secundaria',
          turno: 'mañana',
        },
      },
    ]);
    inscripcionRepo.find.mockResolvedValue([
      {
        idInscripcion: 5,
        fecha: '2026-02-03',
        estado: true,
        idGrado: 6,
        idParalelo: 1,
        idUsuarioEstudiante: 20,
        paralelo: {
          nombre: 'A',
          grado: {
            nombre: '6°',
            nivel: { nombre: 'Secundaria', turno: 'mañana' },
          },
        },
      },
    ]);
    asistenciaRepo.find.mockResolvedValue([
      { estado: EstadoAsistencia.PRESENTE, fecha: '2026-10-01' },
    ]);

    const panel = await service.panelInicioTutor(1);
    expect(panel.hijos).toHaveLength(1);
    expect(panel.hijos[0].nombre).toBe('Sofía');
    expect(panel.hijos[0].resumenAsistencia.presentes).toBe(1);
  });
});
