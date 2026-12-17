import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Materia } from '../../estructura/materia/entities/materia.entity';
import { Paralelo } from '../../estructura/paralelo/entities/paralelo.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { Docente } from '../../usuario/docente/entities/docente.entity';
import { Dia } from '../dia/entities/dia.entity';
import { Dicta } from './entities/dicta.entity';
import { DictaService } from './dicta.service';

describe('DictaService', () => {
  let service: DictaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DictaService,
        { provide: getRepositoryToken(Dicta), useValue: {} },
        { provide: getRepositoryToken(Paralelo), useValue: {} },
        { provide: getRepositoryToken(Docente), useValue: {} },
        { provide: getRepositoryToken(Materia), useValue: {} },
        { provide: getRepositoryToken(Dia), useValue: {} },
        { provide: getRepositoryToken(Inscripcion), useValue: {} },
      ],
    }).compile();

    service = module.get<DictaService>(DictaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
