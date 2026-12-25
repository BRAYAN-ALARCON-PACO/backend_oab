import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { Dicta } from '../../asignacion/dicta/entities/dicta.entity';
import { provideEventEmitterMock } from '../../test/mocks/event-emitter.mock';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { SupervisaService } from '../../usuario/supervisa/supervisa.service';
import { Alerta } from './entities/alerta.entity';
import { DocenteContextService } from '../../usuario/docente/docente-context.service';
import { AlertaService } from './alerta.service';

describe('AlertaService (acceso lectura)', () => {
  let service: AlertaService;
  let supervisaService: { assertTutorSupervisa: jest.Mock };

  const inscripcionRepo = {
    findOne: jest.fn(),
    find: jest.fn().mockResolvedValue([{ idInscripcion: 10 }]),
  };
  const alertaRepo = {
    find: jest.fn().mockResolvedValue([]),
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    supervisaService = { assertTutorSupervisa: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AlertaService,
        { provide: getRepositoryToken(Alerta), useValue: alertaRepo },
        { provide: getRepositoryToken(Inscripcion), useValue: inscripcionRepo },
        {
          provide: getRepositoryToken(Dicta),
          useValue: { find: jest.fn().mockResolvedValue([]) },
        },
        {
          provide: SupervisaService,
          useValue: {
            ...supervisaService,
            idsTutoresDeEstudiante: jest.fn().mockResolvedValue([]),
          },
        },
        provideEventEmitterMock(),
        {
          provide: DocenteContextService,
          useValue: { assertAsesorCurso: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<AlertaService>(AlertaService);
  });

  it('estudiante solo consulta su propio idUsuarioEstudiante', async () => {
    const estudiante = { idUsuario: 50, rol: NombreRol.ESTUDIANTE };

    await service.listarPorEstudiante(50, estudiante);
    expect(alertaRepo.find).toHaveBeenCalled();
  });

  it('estudiante ajeno recibe NotFoundException', async () => {
    const estudiante = { idUsuario: 50, rol: NombreRol.ESTUDIANTE };

    await expect(service.listarPorEstudiante(99, estudiante)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('tutor ajeno recibe NotFoundException vía supervisa', async () => {
    const tutor = { idUsuario: 8, rol: NombreRol.TUTOR };
    supervisaService.assertTutorSupervisa.mockRejectedValue(
      new NotFoundException('Estudiante no encontrado'),
    );

    await expect(service.listarPorEstudiante(99, tutor)).rejects.toThrow(
      NotFoundException,
    );
  });
});
