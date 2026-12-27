import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { LogActividadService } from '../../log-actividad/log-actividad.service';
import { UsuarioService } from '../usuario.service';
import { AdministradorService } from './administrador.service';
import { Nivel } from '../../estructura/nivel/entities/nivel.entity';
import { Administrador } from './entities/administrador.entity';

describe('AdministradorService', () => {
  let service: AdministradorService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdministradorService,
        { provide: getRepositoryToken(Administrador), useValue: {} },
        { provide: getRepositoryToken(Nivel), useValue: {} },
        { provide: UsuarioService, useValue: {} },
        { provide: DataSource, useValue: {} },
        { provide: LogActividadService, useValue: {} },
      ],
    }).compile();

    service = module.get<AdministradorService>(AdministradorService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
