import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Test as TestEntity } from '../test/entities/test.entity';
import { DimensionService } from './dimension.service';
import { Dimension } from './entities/dimension.entity';

describe('DimensionService', () => {
  let service: DimensionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DimensionService,
        { provide: getRepositoryToken(Dimension), useValue: {} },
        { provide: getRepositoryToken(TestEntity), useValue: {} },
      ],
    }).compile();

    service = module.get<DimensionService>(DimensionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
