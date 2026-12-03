import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { LogActividadService } from '../../log-actividad/log-actividad.service';
import { UsuarioService } from '../usuario.service';
import { DocenteService } from './docente.service';
import { Docente } from './entities/docente.entity';

describe('DocenteService', () => {
  let service: DocenteService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DocenteService,
        { provide: getRepositoryToken(Docente), useValue: {} },
        { provide: UsuarioService, useValue: {} },
        { provide: DataSource, useValue: {} },
        { provide: LogActividadService, useValue: {} },
      ],
    }).compile();

    service = module.get<DocenteService>(DocenteService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
