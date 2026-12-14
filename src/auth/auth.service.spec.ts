import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import { LogActividadService } from '../log-actividad/log-actividad.service';
import { AdministradorService } from '../usuario/administrador/administrador.service';
import { DocenteService } from '../usuario/docente/docente.service';
import { EstudianteService } from '../usuario/estudiante/estudiante.service';
import { TutorService } from '../usuario/tutor/tutor.service';
import { UsuarioService } from '../usuario/usuario.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AuthService } from './auth.service';
import { RefreshToken } from './entities/refresh-token.entity';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: JwtService, useValue: {} },
        { provide: ConfigService, useValue: {} },
        { provide: getRepositoryToken(RefreshToken), useValue: {} },
        { provide: UsuarioService, useValue: {} },
        { provide: AdministradorService, useValue: {} },
        { provide: DocenteService, useValue: {} },
        { provide: EstudianteService, useValue: {} },
        { provide: TutorService, useValue: {} },
        { provide: LogActividadService, useValue: {} },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
