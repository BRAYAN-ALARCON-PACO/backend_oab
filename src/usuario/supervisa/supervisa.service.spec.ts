import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import * as fechaLaPaz from '../../common/utils/fecha-la-paz.util';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { Supervisa } from './entities/supervisa.entity';
import { SupervisaService } from './supervisa.service';

describe('SupervisaService (tutor)', () => {
  let service: SupervisaService;
  let supervisaRepo: jest.Mocked<
    Pick<Repository<Supervisa>, 'exist' | 'find' | 'findOne' | 'manager'>
  >;
  let inscripcionRepo: jest.Mocked<Pick<Repository<Inscripcion>, 'find'>>;

  const registroTutor3E2 = {
    idUsuarioEstudiante: 102,
    idUsuarioTutor: 403,
    parentesco: 'Tío',
    esPrincipal: false,
    estudiante: {
      idUsuarioEstudiante: 102,
      usuario: {
        nombre: 'Sofía',
        paterno: 'Ríos',
        materno: 'Medina',
      },
    },
  } as Supervisa;

  const registroTutor3E3 = {
    idUsuarioEstudiante: 103,
    idUsuarioTutor: 403,
    parentesco: 'Padre',
    esPrincipal: true,
    estudiante: {
      idUsuarioEstudiante: 103,
      usuario: {
        nombre: 'Andrés',
        paterno: 'Paredes',
        materno: 'Cusi',
      },
    },
  } as Supervisa;

  const inscripcion6A = {
    idInscripcion: 2,
    fecha: '2026-02-03',
    estado: true,
    idUsuarioEstudiante: 102,
    idGrado: 6,
    idParalelo: 1,
    paralelo: {
      idGrado: 6,
      idParalelo: 1,
      nombre: 'A',
      grado: {
        idGrado: 6,
        nombre: '6°',
        nivel: { idNivel: 1, nombre: 'Secundaria', turno: 'mañana' },
      },
    },
  } as Inscripcion;

  beforeEach(async () => {
    supervisaRepo = {
      exist: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
      manager: {
        findOne: jest.fn(),
      },
    } as unknown as typeof supervisaRepo;
    inscripcionRepo = {
      find: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SupervisaService,
        { provide: getRepositoryToken(Supervisa), useValue: supervisaRepo },
        { provide: getRepositoryToken(Inscripcion), useValue: inscripcionRepo },
        { provide: DataSource, useValue: { transaction: jest.fn() } },
      ],
    }).compile();

    service = module.get<SupervisaService>(SupervisaService);
    jest.spyOn(fechaLaPaz, 'anioActualEnZonaLaPaz').mockReturnValue(2026);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('assertTutorSupervisa', () => {
    it('no lanza si existe vínculo y estudiante', async () => {
      supervisaRepo.exist.mockResolvedValue(true);
      (supervisaRepo.manager.findOne as jest.Mock).mockResolvedValue({
        idUsuarioEstudiante: 102,
      });
      await expect(
        service.assertTutorSupervisa(403, 102),
      ).resolves.toBeUndefined();
    });

    it('lanza el mismo NotFound si no hay vínculo', async () => {
      supervisaRepo.exist.mockResolvedValue(false);
      await expect(service.assertTutorSupervisa(403, 999)).rejects.toThrow(
        new NotFoundException('Estudiante no encontrado'),
      );
    });

    it('lanza el mismo NotFound si el estudiante no existe', async () => {
      supervisaRepo.exist.mockResolvedValue(true);
      (supervisaRepo.manager.findOne as jest.Mock).mockResolvedValue(null);
      await expect(service.assertTutorSupervisa(403, 102)).rejects.toThrow(
        new NotFoundException('Estudiante no encontrado'),
      );
    });
  });

  describe('estudiantesDeTutor', () => {
    it('devuelve los estudiantes del tutor con curso vigente', async () => {
      supervisaRepo.find.mockResolvedValue([
        registroTutor3E2,
        registroTutor3E3,
      ]);
      inscripcionRepo.find.mockResolvedValue([
        inscripcion6A,
        {
          ...inscripcion6A,
          idInscripcion: 3,
          idUsuarioEstudiante: 103,
        },
      ]);

      const lista = await service.estudiantesDeTutor(403);
      expect(lista).toHaveLength(2);
      expect(lista.map((e) => e.idEstudiante).sort()).toEqual([102, 103]);
      expect(lista[0].curso).toEqual({
        idGrado: 6,
        idParalelo: 1,
        grado: '6°',
        paralelo: 'A',
        nivel: 'Secundaria',
        turno: 'mañana',
      });
      expect(lista[0].parentesco).toBe('Tío');
      expect(lista[1].esPrincipal).toBe(true);
    });
  });

  describe('listar', () => {
    it('expone usuario de estudiante y tutor con id, nombre y username', async () => {
      const registro = {
        idUsuarioEstudiante: 102,
        idUsuarioTutor: 403,
        parentesco: 'Padre',
        esPrincipal: true,
        estudiante: {
          idUsuarioEstudiante: 102,
          fecNaci: '2010-01-01',
          direccion: 'Av. 1',
          rude: '123',
          usuario: {
            idUsuario: 102,
            nombre: 'Sofía',
            paterno: 'Ríos',
            materno: 'Medina',
            username: 'sofia_r',
            ci: '1234567',
            cambioPswd: false,
            estado: true,
            rol: {
              idRol: 3,
              nombre: 'estudiante',
              descripcion: null,
              activo: true,
            },
          },
        },
        tutor: {
          idUsuarioTutor: 403,
          telefono: '70000000',
          direccion: 'Av. 2',
          contactoAdicional: null,
          usuario: {
            idUsuario: 403,
            nombre: 'Carlos',
            paterno: 'Ríos',
            materno: 'Vega',
            username: 'carlos_r',
            ci: '7654321',
            cambioPswd: false,
            estado: true,
            rol: { idRol: 4, nombre: 'tutor', descripcion: null, activo: true },
          },
        },
      } as Supervisa;

      supervisaRepo.find.mockResolvedValue([registro]);

      const lista = await service.listar();

      expect(lista).toHaveLength(1);
      expect(lista[0].estudiante?.usuario).toMatchObject({
        idUsuario: 102,
        nombre: 'Sofía',
        username: 'sofia_r',
      });
      expect(lista[0].tutor?.usuario).toMatchObject({
        idUsuario: 403,
        nombre: 'Carlos',
        username: 'carlos_r',
      });
    });
  });

  describe('estudianteDeTutor', () => {
    it('devuelve estudiante secundario y principal con el mismo acceso', async () => {
      supervisaRepo.exist.mockResolvedValue(true);
      (supervisaRepo.manager.findOne as jest.Mock).mockResolvedValue({
        idUsuarioEstudiante: 102,
      });
      supervisaRepo.findOne.mockResolvedValue(registroTutor3E2);
      inscripcionRepo.find.mockResolvedValue([inscripcion6A]);

      const item = await service.estudianteDeTutor(403, 102);
      expect(item.idEstudiante).toBe(102);
      expect(item.esPrincipal).toBe(false);
      expect(item.curso?.paralelo).toBe('A');
    });
  });

  describe('conRecursoEstudianteSupervisado', () => {
    it('devuelve el recurso tras validar supervisión', async () => {
      supervisaRepo.exist.mockResolvedValue(true);
      (supervisaRepo.manager.findOne as jest.Mock).mockResolvedValue({
        idUsuarioEstudiante: 102,
      });
      const recurso = await service.conRecursoEstudianteSupervisado(
        403,
        102,
        () => Promise.resolve({ idPermiso: 1 }),
      );
      expect(recurso).toEqual({ idPermiso: 1 });
    });
  });
});
