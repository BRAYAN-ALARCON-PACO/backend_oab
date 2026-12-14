import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Materia } from './entities/materia.entity';
import { MateriaService } from './materia.service';

describe('MateriaService', () => {
  let service: MateriaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MateriaService,
        { provide: getRepositoryToken(Materia), useValue: {} },
      ],
    }).compile();

    service = module.get<MateriaService>(MateriaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
