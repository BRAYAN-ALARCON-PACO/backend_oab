import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { Docente } from '../../usuario/docente/entities/docente.entity';
import { Citacion } from './entities/citacion.entity';
import { CitacionService } from './citacion.service';

describe('CitacionService', () => {
  let service: CitacionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CitacionService,
        { provide: getRepositoryToken(Citacion), useValue: {} },
        { provide: getRepositoryToken(Inscripcion), useValue: {} },
        { provide: getRepositoryToken(Docente), useValue: {} },
      ],
    }).compile();

    service = module.get<CitacionService>(CitacionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});