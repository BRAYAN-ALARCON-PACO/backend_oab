import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { LogActividadService } from '../../log-actividad/log-actividad.service';
import { UsuarioService } from '../usuario.service';
import { Psicologo } from './entities/psicologo.entity';
import { PsicologoService } from './psicologo.service';

describe('PsicologoService', () => {
  let service: PsicologoService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PsicologoService,
        { provide: getRepositoryToken(Psicologo), useValue: {} },
        { provide: UsuarioService, useValue: {} },
        { provide: DataSource, useValue: { transaction: jest.fn() } },
        { provide: LogActividadService, useValue: { registrar: jest.fn() } },
      ],
    }).compile();

    service = module.get<PsicologoService>(PsicologoService);
  });

  it('debe estar definido', () => {
    expect(service).toBeDefined();
  });
});
