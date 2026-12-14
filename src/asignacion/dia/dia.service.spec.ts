import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Dia } from './entities/dia.entity';
import { DiaService } from './dia.service';

describe('DiaService', () => {
  let service: DiaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DiaService,
        { provide: getRepositoryToken(Dia), useValue: {} },
      ],
    }).compile();

    service = module.get<DiaService>(DiaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
