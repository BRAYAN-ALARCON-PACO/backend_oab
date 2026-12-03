import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { LogActividadService } from '../../log-actividad/log-actividad.service';
import { UsuarioService } from '../usuario.service';
import { Estudiante } from './entities/estudiante.entity';
import { EstudianteService } from './estudiante.service';

describe('EstudianteService', () => {
  let service: EstudianteService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EstudianteService,
        { provide: getRepositoryToken(Estudiante), useValue: {} },
        { provide: UsuarioService, useValue: {} },
        { provide: DataSource, useValue: {} },
        { provide: LogActividadService, useValue: {} },
      ],
    }).compile();

    service = module.get<EstudianteService>(EstudianteService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
