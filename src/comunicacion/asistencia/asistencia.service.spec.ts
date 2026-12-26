import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { Estudiante } from '../../usuario/estudiante/entities/estudiante.entity';
import { Supervisa } from '../../usuario/supervisa/entities/supervisa.entity';
import { Dicta } from '../../asignacion/dicta/entities/dicta.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { LogActividadService } from '../../log-actividad/log-actividad.service';
import { provideEventEmitterMock } from '../../test/mocks/event-emitter.mock';
import { SupervisaService } from '../../usuario/supervisa/supervisa.service';
import { Trimestre } from '../../estructura/trimestre/entities/trimestre.entity';
import { Permiso } from '../permiso/entities/permiso.entity';
import { Asistencia } from './entities/asistencia.entity';
import { AsistenciaService } from './asistencia.service';

describe('AsistenciaService (acceso tutor)', () => {
  let service: AsistenciaService;
  let supervisaService: { assertTutorSupervisa: jest.Mock };

  const asistenciaRepo = {
    findOne: jest.fn(),
    find: jest.fn().mockResolvedValue([]),
  };
  const estudianteRepo = {
    findOne: jest.fn().mockResolvedValue({ idUsuarioEstudiante: 102 }),
  };

  const tutor = { idUsuario: 403, rol: NombreRol.TUTOR } as const;
  const admin = { idUsuario: 1, rol: NombreRol.ADMINISTRADOR } as const;

  beforeEach(async () => {
    supervisaService = { assertTutorSupervisa: jest.fn() };
    asistenciaRepo.findOne.mockReset();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AsistenciaService,
        { provide: getRepositoryToken(Asistencia), useValue: asistenciaRepo },
        { provide: getRepositoryToken(Estudiante), useValue: estudianteRepo },
        { provide: getRepositoryToken(Permiso), useValue: {} },
        { provide: getRepositoryToken(Supervisa), useValue: {} },
        {
          provide: getRepositoryToken(Trimestre),
          useValue: { find: jest.fn().mockResolvedValue([]) },
        },
        { provide: getRepositoryToken(Dicta), useValue: {} },
        { provide: getRepositoryToken(Inscripcion), useValue: {} },
        {
          provide: SupervisaService,
          useValue: {
            ...supervisaService,
            idsTutoresDeEstudiante: jest.fn().mockResolvedValue([]),
          },
        },
        provideEventEmitterMock(),
        {
          provide: LogActividadService,
          useValue: { registrar: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<AsistenciaService>(AsistenciaService);
  });

  it('listarPorEstudiante: tutor supervisado invoca assertTutorSupervisa', async () => {
    supervisaService.assertTutorSupervisa.mockResolvedValue(undefined);

    await service.listarPorEstudiante(102, tutor);

    expect(supervisaService.assertTutorSupervisa).toHaveBeenCalledWith(
      403,
      102,
    );
    expect(asistenciaRepo.find).toHaveBeenCalled();
  });

  it('listarPorEstudiante: tutor ajeno recibe NotFoundException', async () => {
    supervisaService.assertTutorSupervisa.mockRejectedValue(
      new NotFoundException('Estudiante no encontrado'),
    );

    await expect(service.listarPorEstudiante(999, tutor)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('obtener: administrador no invoca assertTutorSupervisa', async () => {
    asistenciaRepo.findOne.mockResolvedValue({
      idAsistencia: 1,
      idUsuarioEstudiante: 102,
      fecha: '2026-01-01',
      estado: 'PRESENTE',
      idPermiso: null,
    });

    await service.obtener(1, admin);

    expect(supervisaService.assertTutorSupervisa).not.toHaveBeenCalled();
  });

  it('obtener: tutor ajeno recibe NotFoundException', async () => {
    asistenciaRepo.findOne.mockResolvedValue({
      idAsistencia: 1,
      idUsuarioEstudiante: 102,
      fecha: '2026-01-01',
      estado: 'PRESENTE',
      idPermiso: null,
    });
    supervisaService.assertTutorSupervisa.mockRejectedValue(
      new NotFoundException('Estudiante no encontrado'),
    );

    await expect(service.obtener(1, tutor)).rejects.toThrow(NotFoundException);
  });
});
