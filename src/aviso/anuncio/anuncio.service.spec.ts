import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Nivel } from '../../estructura/nivel/entities/nivel.entity';
import { Administrador } from '../../usuario/administrador/entities/administrador.entity';
import { AnuncioService } from './anuncio.service';
import { Anuncio } from './entities/anuncio.entity';

describe('AnuncioService', () => {
  let service: AnuncioService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AnuncioService,
        { provide: getRepositoryToken(Anuncio), useValue: {} },
        { provide: getRepositoryToken(Nivel), useValue: {} },
        { provide: getRepositoryToken(Administrador), useValue: {} },
      ],
    }).compile();

    service = module.get<AnuncioService>(AnuncioService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
