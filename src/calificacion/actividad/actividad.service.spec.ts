import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Materia } from '../../estructura/materia/entities/materia.entity';
import { Paralelo } from '../../estructura/paralelo/entities/paralelo.entity';
import { Trimestre } from '../../estructura/trimestre/entities/trimestre.entity';
import { Docente } from '../../usuario/docente/entities/docente.entity';
import { Categoria } from '../categoria/entities/categoria.entity';
import { Actividad } from './entities/actividad.entity';
import { ActividadService } from './actividad.service';

describe('ActividadService', () => {
  let service: ActividadService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ActividadService,
        { provide: getRepositoryToken(Actividad), useValue: {} },
        { provide: getRepositoryToken(Materia), useValue: {} },
        { provide: getRepositoryToken(Docente), useValue: {} },
        { provide: getRepositoryToken(Trimestre), useValue: {} },
        { provide: getRepositoryToken(Categoria), useValue: {} },
        { provide: getRepositoryToken(Paralelo), useValue: {} },
      ],
    }).compile();

    service = module.get<ActividadService>(ActividadService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
