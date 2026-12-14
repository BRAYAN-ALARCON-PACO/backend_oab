import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Administrador } from '../../usuario/administrador/entities/administrador.entity';
import { Nivel } from './entities/nivel.entity';
import { NivelService } from './nivel.service';

describe('NivelService', () => {
  let service: NivelService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NivelService,
        { provide: getRepositoryToken(Nivel), useValue: {} },
        { provide: getRepositoryToken(Administrador), useValue: {} },
      ],
    }).compile();

    service = module.get<NivelService>(NivelService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
