import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Dimension } from '../dimension/entities/dimension.entity';
import { Pregunta } from './entities/pregunta.entity';
import { PreguntaService } from './pregunta.service';

describe('PreguntaService', () => {
  let service: PreguntaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PreguntaService,
        { provide: getRepositoryToken(Pregunta), useValue: {} },
        { provide: getRepositoryToken(Dimension), useValue: {} },
      ],
    }).compile();

    service = module.get<PreguntaService>(PreguntaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
