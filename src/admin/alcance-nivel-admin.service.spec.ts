import { ForbiddenException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AlcanceNivelAdminService } from './alcance-nivel-admin.service';
import { Administrador } from '../usuario/administrador/entities/administrador.entity';
import { Grado } from '../estructura/grado/entities/grado.entity';
import { Paralelo } from '../estructura/paralelo/entities/paralelo.entity';

describe('AlcanceNivelAdminService', () => {
  let service: AlcanceNivelAdminService;
  const administradorRepo = {
    findOne: jest.fn(),
  };
  const gradoRepo = {
    findOne: jest.fn(),
  };
  const paraleloRepo = {
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        AlcanceNivelAdminService,
        {
          provide: getRepositoryToken(Administrador),
          useValue: administradorRepo,
        },
        { provide: getRepositoryToken(Grado), useValue: gradoRepo },
        { provide: getRepositoryToken(Paralelo), useValue: paraleloRepo },
      ],
    }).compile();
    service = module.get(AlcanceNivelAdminService);
  });

  it('assertGrado rechaza grado de otro nivel', async () => {
    administradorRepo.findOne.mockResolvedValue({ idNivel: 1 });
    gradoRepo.findOne.mockResolvedValue({ idGrado: 10, idNivel: 2 });
    await expect(service.assertGrado(1, 10)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });

  it('assertGrado permite grado del mismo nivel', async () => {
    administradorRepo.findOne.mockResolvedValue({ idNivel: 1 });
    gradoRepo.findOne.mockResolvedValue({ idGrado: 10, idNivel: 1 });
    await expect(service.assertGrado(1, 10)).resolves.toEqual({
      idGrado: 10,
      idNivel: 1,
    });
  });
});
