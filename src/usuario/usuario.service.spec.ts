import { Test, TestingModule } from '@nestjs/testing';
import { LogActividadService } from '../log-actividad/log-actividad.service';
import { Usuario } from './entities/usuario.entity';
import { UsuarioService } from './usuario.service';
import { getRepositoryToken } from '@nestjs/typeorm';

describe('UsuarioService', () => {
  let service: UsuarioService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsuarioService,
        { provide: getRepositoryToken(Usuario), useValue: {} },
        { provide: LogActividadService, useValue: {} },
      ],
    }).compile();

    service = module.get<UsuarioService>(UsuarioService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
