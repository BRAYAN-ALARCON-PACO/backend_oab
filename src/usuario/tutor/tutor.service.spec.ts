import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { LogActividadService } from '../../log-actividad/log-actividad.service';
import { UsuarioService } from '../usuario.service';
import { Tutor } from './entities/tutor.entity';
import { TutorService } from './tutor.service';

describe('TutorService', () => {
  let service: TutorService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TutorService,
        { provide: getRepositoryToken(Tutor), useValue: {} },
        { provide: UsuarioService, useValue: {} },
        { provide: DataSource, useValue: {} },
        { provide: LogActividadService, useValue: {} },
      ],
    }).compile();

    service = module.get<TutorService>(TutorService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
