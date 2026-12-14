import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Nivel } from '../nivel/entities/nivel.entity';
import { Grado } from './entities/grado.entity';
import { GradoService } from './grado.service';

describe('GradoService', () => {
  let service: GradoService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GradoService,
        { provide: getRepositoryToken(Grado), useValue: {} },
        { provide: getRepositoryToken(Nivel), useValue: {} },
      ],
    }).compile();

    service = module.get<GradoService>(GradoService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
