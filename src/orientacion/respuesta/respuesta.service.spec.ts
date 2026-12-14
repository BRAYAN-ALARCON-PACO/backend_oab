import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Estudiante } from '../../usuario/estudiante/entities/estudiante.entity';
import { Pregunta } from '../pregunta/entities/pregunta.entity';
import { Respuesta } from './entities/respuesta.entity';
import { RespuestaService } from './respuesta.service';

describe('RespuestaService', () => {
  let service: RespuestaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RespuestaService,
        { provide: getRepositoryToken(Respuesta), useValue: {} },
        { provide: getRepositoryToken(Pregunta), useValue: {} },
        { provide: getRepositoryToken(Estudiante), useValue: {} },
      ],
    }).compile();

    service = module.get<RespuestaService>(RespuestaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
