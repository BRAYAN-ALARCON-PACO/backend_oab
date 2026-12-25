import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Dicta } from '../../asignacion/dicta/entities/dicta.entity';
import { Materia } from '../../estructura/materia/entities/materia.entity';
import { Paralelo } from '../../estructura/paralelo/entities/paralelo.entity';
import { Docente } from '../../usuario/docente/entities/docente.entity';
import { Supervisa } from '../../usuario/supervisa/entities/supervisa.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { provideEventEmitterMock } from '../../test/mocks/event-emitter.mock';
import { SupervisaService } from '../../usuario/supervisa/supervisa.service';
import { ComunicadoService } from './comunicado.service';
import { Comunicado } from './entities/comunicado.entity';
import { NombreRol } from '../../common/enums/nombre-rol.enum';

describe('ComunicadoService', () => {
  let service: ComunicadoService;
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      providers: [
        ComunicadoService,
        { provide: getRepositoryToken(Comunicado), useValue: {} },
        { provide: getRepositoryToken(Docente), useValue: {} },
        { provide: getRepositoryToken(Materia), useValue: {} },
        { provide: getRepositoryToken(Paralelo), useValue: {} },
        { provide: getRepositoryToken(Dicta), useValue: {} },
        {
          provide: getRepositoryToken(Inscripcion),
          useValue: { find: jest.fn() },
        },
        {
          provide: getRepositoryToken(Supervisa),
          useValue: { find: jest.fn() },
        },
        {
          provide: SupervisaService,
          useValue: { idsTutoresDeEstudiante: jest.fn().mockResolvedValue([]) },
        },
        provideEventEmitterMock(),
      ],
    }).compile();

    service = module.get<ComunicadoService>(ComunicadoService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('listar: estudiante sin inscripción vigente devuelve vacío', async () => {
    const inscripcionRepo = module.get<{
      find: jest.Mock;
    }>(getRepositoryToken(Inscripcion));
    inscripcionRepo.find.mockResolvedValue([]);
    const resultado = await service.listar({
      idUsuario: 10,
      username: 'alu',
      rol: NombreRol.ESTUDIANTE,
    });
    expect(resultado).toEqual([]);
  });
});
