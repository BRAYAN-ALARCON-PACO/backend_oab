import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Paralelo } from '../../estructura/paralelo/entities/paralelo.entity';
import { Docente } from '../../usuario/docente/entities/docente.entity';
import { Asesora } from './entities/asesora.entity';
import { AsesoraService } from './asesora.service';

describe('AsesoraService', () => {
  let service: AsesoraService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AsesoraService,
        { provide: getRepositoryToken(Asesora), useValue: {} },
        { provide: getRepositoryToken(Paralelo), useValue: {} },
        { provide: getRepositoryToken(Docente), useValue: {} },
      ],
    }).compile();

    service = module.get<AsesoraService>(AsesoraService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
