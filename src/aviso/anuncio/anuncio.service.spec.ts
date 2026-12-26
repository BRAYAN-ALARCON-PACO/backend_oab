import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { Dicta } from '../../asignacion/dicta/entities/dicta.entity';
import { Grado } from '../../estructura/grado/entities/grado.entity';
import { Nivel } from '../../estructura/nivel/entities/nivel.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { Administrador } from '../../usuario/administrador/entities/administrador.entity';
import { Supervisa } from '../../usuario/supervisa/entities/supervisa.entity';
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
        { provide: getRepositoryToken(Dicta), useValue: {} },
        { provide: getRepositoryToken(Grado), useValue: {} },
        { provide: getRepositoryToken(Inscripcion), useValue: {} },
        { provide: getRepositoryToken(Supervisa), useValue: {} },
        {
          provide: DataSource,
          useValue: {
            transaction: jest.fn((fn: (m: unknown) => unknown) =>
              fn({
                getRepository: () => ({ create: jest.fn(), save: jest.fn() }),
              }),
            ),
          },
        },
      ],
    }).compile();

    service = module.get<AnuncioService>(AnuncioService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
