import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { Alerta } from './entities/alerta.entity';
import { AlertaService } from './alerta.service';

describe('AlertaService', () => {
  let service: AlertaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AlertaService,
        { provide: getRepositoryToken(Alerta), useValue: {} },
        { provide: getRepositoryToken(Inscripcion), useValue: {} },
      ],
    }).compile();

    service = module.get<AlertaService>(AlertaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});