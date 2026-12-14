import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Dimension } from '../dimension/entities/dimension.entity';
import { Apoya } from './entities/apoya.entity';
import { ApoyaService } from './apoya.service';

describe('ApoyaService', () => {
  let service: ApoyaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ApoyaService,
        { provide: getRepositoryToken(Apoya), useValue: {} },
        { provide: getRepositoryToken(Dimension), useValue: {} },
      ],
    }).compile();

    service = module.get<ApoyaService>(ApoyaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
