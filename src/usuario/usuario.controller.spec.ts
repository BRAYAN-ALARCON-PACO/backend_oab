import { Test, TestingModule } from '@nestjs/testing';
import { UsuarioController } from './usuario.controller';
import { AuthService } from '../auth/auth.service';
import { UsuarioService } from './usuario.service';
import { UsuarioBuscarService } from './usuario-buscar.service';

describe('UsuarioController', () => {
  let controller: UsuarioController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsuarioController],
      providers: [
        { provide: UsuarioService, useValue: {} },
        {
          provide: AuthService,
          useValue: { revocarSesionesDelUsuario: jest.fn() },
        },
        { provide: UsuarioBuscarService, useValue: {} },
      ],
    }).compile();

    controller = module.get<UsuarioController>(UsuarioController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
