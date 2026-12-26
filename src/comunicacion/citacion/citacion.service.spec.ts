import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Dicta } from '../../asignacion/dicta/entities/dicta.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { Usuario } from '../../usuario/entities/usuario.entity';
import { Citacion } from './entities/citacion.entity';
import { NotFoundException } from '@nestjs/common';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { provideEventEmitterMock } from '../../test/mocks/event-emitter.mock';
import { SupervisaService } from '../../usuario/supervisa/supervisa.service';
import { CitacionService } from './citacion.service';

describe('CitacionService', () => {
  let service: CitacionService;
  let supervisaService: { assertTutorSupervisa: jest.Mock };

  const inscripcionRepo = {
    findOne: jest
      .fn()
      .mockResolvedValue({ idInscripcion: 1, idUsuarioEstudiante: 102 }),
    find: jest.fn().mockResolvedValue([{ idInscripcion: 1 }]),
  };
  const citacionRepo = {
    find: jest.fn().mockResolvedValue([]),
  };

  beforeEach(async () => {
    supervisaService = { assertTutorSupervisa: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CitacionService,
        { provide: getRepositoryToken(Citacion), useValue: citacionRepo },
        { provide: getRepositoryToken(Inscripcion), useValue: inscripcionRepo },
        {
          provide: getRepositoryToken(Dicta),
          useValue: { findOne: jest.fn() },
        },
        {
          provide: getRepositoryToken(Usuario),
          useValue: { findOne: jest.fn() },
        },
        {
          provide: SupervisaService,
          useValue: {
            ...supervisaService,
            idsTutoresDeEstudiante: jest.fn().mockResolvedValue([]),
          },
        },
        provideEventEmitterMock(),
      ],
    }).compile();

    service = module.get<CitacionService>(CitacionService);
  });

  it('tutor supervisado puede listar por inscripción', async () => {
    supervisaService.assertTutorSupervisa.mockResolvedValue(undefined);
    const tutor = { idUsuario: 5, rol: NombreRol.TUTOR };

    await service.listarPorInscripcion(1, tutor);

    expect(supervisaService.assertTutorSupervisa).toHaveBeenCalledWith(5, 102);
  });

  it('tutor ajeno recibe NotFoundException al listar por estudiante', async () => {
    supervisaService.assertTutorSupervisa.mockRejectedValue(
      new NotFoundException('Estudiante no encontrado'),
    );
    const tutor = { idUsuario: 5, rol: NombreRol.TUTOR };

    await expect(service.listarPorEstudiante(999, tutor)).rejects.toThrow(
      NotFoundException,
    );
  });
});
