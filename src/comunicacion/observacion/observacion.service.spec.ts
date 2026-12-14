import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Dicta } from '../../asignacion/dicta/entities/dicta.entity';
import { Materia } from '../../estructura/materia/entities/materia.entity';
import { Docente } from '../../usuario/docente/entities/docente.entity';
import { Estudiante } from '../../usuario/estudiante/entities/estudiante.entity';
import { SupervisaService } from '../../usuario/supervisa/supervisa.service';
import { Observacion } from './entities/observacion.entity';
import { ObservacionService } from './observacion.service';

describe('ObservacionService', () => {
  let service: ObservacionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ObservacionService,
        { provide: getRepositoryToken(Observacion), useValue: {} },
        { provide: getRepositoryToken(Estudiante), useValue: {} },
        { provide: getRepositoryToken(Docente), useValue: {} },
        { provide: getRepositoryToken(Materia), useValue: {} },
        { provide: getRepositoryToken(Dicta), useValue: {} },
        {
          provide: SupervisaService,
          useValue: { assertTutorSupervisa: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<ObservacionService>(ObservacionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
