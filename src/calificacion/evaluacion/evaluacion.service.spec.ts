import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Trimestre } from '../../estructura/trimestre/entities/trimestre.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { Actividad } from '../actividad/entities/actividad.entity';
import { Evaluacion } from './entities/evaluacion.entity';
import { EvaluacionService } from './evaluacion.service';

describe('EvaluacionService', () => {
  let service: EvaluacionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EvaluacionService,
        { provide: getRepositoryToken(Evaluacion), useValue: {} },
        { provide: getRepositoryToken(Inscripcion), useValue: {} },
        { provide: getRepositoryToken(Actividad), useValue: {} },
        { provide: getRepositoryToken(Trimestre), useValue: {} },
      ],
    }).compile();

    service = module.get<EvaluacionService>(EvaluacionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
