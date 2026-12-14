import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Paralelo } from '../estructura/paralelo/entities/paralelo.entity';
import { Estudiante } from '../usuario/estudiante/entities/estudiante.entity';
import { Inscripcion } from './entities/inscripcion.entity';
import { InscripcionService } from './inscripcion.service';

describe('InscripcionService', () => {
  let service: InscripcionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InscripcionService,
        { provide: getRepositoryToken(Inscripcion), useValue: {} },
        { provide: getRepositoryToken(Estudiante), useValue: {} },
        { provide: getRepositoryToken(Paralelo), useValue: {} },
      ],
    }).compile();

    service = module.get<InscripcionService>(InscripcionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
