import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CarreraService } from './carrera.service';
import { Carrera } from './entities/carrera.entity';

describe('CarreraService', () => {
  let service: CarreraService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CarreraService,
        { provide: getRepositoryToken(Carrera), useValue: {} },
      ],
    }).compile();

    service = module.get<CarreraService>(CarreraService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
