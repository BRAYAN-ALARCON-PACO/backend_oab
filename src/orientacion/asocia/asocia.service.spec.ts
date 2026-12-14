import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Carrera } from '../carrera/entities/carrera.entity';
import { Dimension } from '../dimension/entities/dimension.entity';
import { Asocia } from './entities/asocia.entity';
import { AsociaService } from './asocia.service';

describe('AsociaService', () => {
  let service: AsociaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AsociaService,
        { provide: getRepositoryToken(Asocia), useValue: {} },
        { provide: getRepositoryToken(Dimension), useValue: {} },
        { provide: getRepositoryToken(Carrera), useValue: {} },
      ],
    }).compile();

    service = module.get<AsociaService>(AsociaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
