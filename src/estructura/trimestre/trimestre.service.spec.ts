import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Trimestre } from './entities/trimestre.entity';
import { TrimestreService } from './trimestre.service';

describe('TrimestreService', () => {
  let service: TrimestreService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TrimestreService,
        { provide: getRepositoryToken(Trimestre), useValue: {} },
      ],
    }).compile();

    service = module.get<TrimestreService>(TrimestreService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
