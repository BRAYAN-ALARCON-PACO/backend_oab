import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Grado } from '../grado/entities/grado.entity';
import { Paralelo } from './entities/paralelo.entity';
import { ParaleloService } from './paralelo.service';

describe('ParaleloService', () => {
  let service: ParaleloService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ParaleloService,
        { provide: getRepositoryToken(Paralelo), useValue: {} },
        { provide: getRepositoryToken(Grado), useValue: {} },
      ],
    }).compile();

    service = module.get<ParaleloService>(ParaleloService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
