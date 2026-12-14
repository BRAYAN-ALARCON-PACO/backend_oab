import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Dicta } from '../../asignacion/dicta/entities/dicta.entity';
import { Materia } from '../../estructura/materia/entities/materia.entity';
import { Paralelo } from '../../estructura/paralelo/entities/paralelo.entity';
import { Docente } from '../../usuario/docente/entities/docente.entity';
import { ComunicadoService } from './comunicado.service';
import { Comunicado } from './entities/comunicado.entity';

describe('ComunicadoService', () => {
  let service: ComunicadoService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ComunicadoService,
        { provide: getRepositoryToken(Comunicado), useValue: {} },
        { provide: getRepositoryToken(Docente), useValue: {} },
        { provide: getRepositoryToken(Materia), useValue: {} },
        { provide: getRepositoryToken(Paralelo), useValue: {} },
        { provide: getRepositoryToken(Dicta), useValue: {} },
      ],
    }).compile();

    service = module.get<ComunicadoService>(ComunicadoService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
