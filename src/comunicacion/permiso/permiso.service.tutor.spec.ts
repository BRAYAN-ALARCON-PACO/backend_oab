import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import * as fechaLaPaz from '../../common/utils/fecha-la-paz.util';
import { Administrador } from '../../usuario/administrador/entities/administrador.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { Grado } from '../../estructura/grado/entities/grado.entity';
import { Paralelo } from '../../estructura/paralelo/entities/paralelo.entity';
import { provideEventEmitterMock } from '../../test/mocks/event-emitter.mock';
import { SupervisaService } from '../../usuario/supervisa/supervisa.service';
import { Tutor } from '../../usuario/tutor/entities/tutor.entity';
import { Asistencia } from '../asistencia/entities/asistencia.entity';
import { EstadoPermiso } from './enums/estado-permiso.enum';
import { Permiso } from './entities/permiso.entity';
import { PermisoService } from './permiso.service';

describe('PermisoService (tutor por estudiante)', () => {
  let service: PermisoService;
  let permisoRepo: {
    find: jest.Mock;
    findOne: jest.Mock;
    save: jest.Mock;
    create: jest.Mock;
    remove: jest.Mock;
  };
  let asistenciaRepo: { find: jest.Mock };
  let supervisaService: { estudiantesDeTutor: jest.Mock };

  beforeEach(async () => {
    permisoRepo = {
      find: jest.fn(),
      findOne: jest.fn(),
      save: jest.fn(),
      create: jest.fn((v: Partial<Permiso>) => v as Permiso),
      remove: jest.fn().mockResolvedValue(undefined),
    };
    asistenciaRepo = { find: jest.fn() };
    supervisaService = { estudiantesDeTutor: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PermisoService,
        { provide: getRepositoryToken(Permiso), useValue: permisoRepo },
        {
          provide: getRepositoryToken(Tutor),
          useValue: { findOne: jest.fn() },
        },
        {
          provide: getRepositoryToken(Administrador),
          useValue: { findOne: jest.fn() },
        },
        { provide: getRepositoryToken(Asistencia), useValue: asistenciaRepo },
        { provide: getRepositoryToken(Inscripcion), useValue: {} },
        { provide: getRepositoryToken(Paralelo), useValue: {} },
        { provide: getRepositoryToken(Grado), useValue: {} },
        { provide: SupervisaService, useValue: supervisaService },
        provideEventEmitterMock(),
      ],
    }).compile();

    service = module.get(PermisoService);
    jest.spyOn(fechaLaPaz, 'anioActualEnZonaLaPaz').mockReturnValue(2026);
    supervisaService.estudiantesDeTutor.mockResolvedValue([
      { idEstudiante: 10 },
      { idEstudiante: 20 },
    ]);
  });

  it('no muestra permiso enlazado en asistencia de hijo A al consultar hijo B', async () => {
    asistenciaRepo.find.mockImplementation(
      (opts: { where: Record<string, unknown> }) => {
        if ('idUsuarioEstudiante' in opts.where) {
          const id = opts.where.idUsuarioEstudiante;
          if (id === 20) return [];
          return [
            { idPermiso: 50, fecha: '2026-05-10', idUsuarioEstudiante: 10 },
          ];
        }
        if (opts.where.idPermiso) {
          return [
            {
              idPermiso: 50,
              idUsuarioEstudiante: 10,
              fecha: '2026-05-10',
            },
          ];
        }
        return [];
      },
    );
    permisoRepo.find.mockImplementation(
      (opts: { where?: Record<string, unknown> }) => {
        if (opts.where?.idUsuarioTutor) {
          return [
            {
              idPermiso: 50,
              idUsuarioTutor: 1,
              motivo: 'Médico',
              urlEvidencia: '/imagenes/x.jpg',
              fechaInicio: '2026-05-10',
              fechaFin: '2026-05-10',
              estado: EstadoPermiso.APROBADO,
            },
          ];
        }
        return [
          {
            idPermiso: 50,
            idUsuarioTutor: 1,
            motivo: 'Médico',
            urlEvidencia: '/imagenes/x.jpg',
            fechaInicio: '2026-05-10',
            fechaFin: '2026-05-10',
            estado: EstadoPermiso.APROBADO,
          },
        ];
      },
    );

    const resultado = await service.permisosTutorPorEstudiante(1, 20);
    expect(resultado.items).toHaveLength(0);
  });

  it('co-tutor ve permiso aplicado en asistencia al estudiante compartido', async () => {
    asistenciaRepo.find.mockImplementation(
      (opts: { where: Record<string, unknown> }) => {
        if ('idUsuarioEstudiante' in opts.where) {
          return [
            { idPermiso: 60, fecha: '2026-06-01', idUsuarioEstudiante: 10 },
          ];
        }
        return [];
      },
    );
    permisoRepo.find.mockResolvedValue([
      {
        idPermiso: 60,
        idUsuarioTutor: 99,
        motivo: 'Viaje',
        urlEvidencia: '/imagenes/y.jpg',
        fechaInicio: '2026-06-01',
        fechaFin: '2026-06-02',
        estado: EstadoPermiso.APROBADO,
      },
    ]);

    const resultado = await service.permisosTutorPorEstudiante(1, 10);
    expect(resultado.items).toHaveLength(1);
    expect(resultado.items[0].vinculacion).toBe('ESTUDIANTE');
    expect(resultado.items[0].fechasAsistencia).toEqual(['2026-06-01']);
    expect(resultado.items[0].esPropio).toBe(false);
  });

  it('permiso pendiente con 2 hijos aparece como PENDIENTE_ASIGNACION', async () => {
    asistenciaRepo.find.mockResolvedValue([]);
    permisoRepo.find.mockImplementation(
      (opts: { where?: Record<string, unknown> }) => {
        const permiso = {
          idPermiso: 70,
          idUsuarioTutor: 1,
          motivo: 'Nuevo',
          urlEvidencia: '/imagenes/z.jpg',
          fechaInicio: '2026-07-01',
          fechaFin: '2026-07-02',
          estado: EstadoPermiso.PENDIENTE,
        };
        if (opts.where?.idUsuarioTutor) {
          return [permiso];
        }
        return [permiso];
      },
    );

    const resultado = await service.permisosTutorPorEstudiante(1, 10);
    expect(resultado.items[0].vinculacion).toBe('PENDIENTE_ASIGNACION');
  });

  it('rechaza eliminar permiso de otro tutor', async () => {
    permisoRepo.findOne.mockResolvedValue({
      idPermiso: 1,
      idUsuarioTutor: 2,
      estado: EstadoPermiso.PENDIENTE,
    });

    await expect(
      service.eliminar(1, {
        idUsuario: 1,
        rol: NombreRol.TUTOR,
        username: 't1',
      }),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(permisoRepo.remove).not.toHaveBeenCalled();
  });

  it('rechaza eliminar permiso que no está pendiente', async () => {
    permisoRepo.findOne.mockResolvedValue({
      idPermiso: 1,
      idUsuarioTutor: 1,
      estado: EstadoPermiso.APROBADO,
    });

    await expect(
      service.eliminar(1, {
        idUsuario: 1,
        rol: NombreRol.TUTOR,
        username: 't1',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });
});
