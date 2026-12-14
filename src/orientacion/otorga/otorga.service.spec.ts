import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Materia } from '../../estructura/materia/entities/materia.entity';
import { Dimension } from '../dimension/entities/dimension.entity';
import { Otorga } from './entities/otorga.entity';
import { OtorgaService } from './otorga.service';

describe('OtorgaService', () => {
  let service: OtorgaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OtorgaService,
        { provide: getRepositoryToken(Otorga), useValue: {} },
        { provide: getRepositoryToken(Dimension), useValue: {} },
        { provide: getRepositoryToken(Materia), useValue: {} },
      ],
    }).compile();

    service = module.get<OtorgaService>(OtorgaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
