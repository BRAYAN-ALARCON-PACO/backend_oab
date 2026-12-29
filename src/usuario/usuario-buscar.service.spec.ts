import { ForbiddenException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { Administrador } from './administrador/entities/administrador.entity';
import { UsuarioBuscarService } from './usuario-buscar.service';

describe('UsuarioBuscarService', () => {
  let service: UsuarioBuscarService;
  let queryMock: jest.Mock;
  let administradorRepo: { findOne: jest.Mock };

  const filaAna = {
    id_usuario: 10,
    nombre: 'Ana',
    paterno: 'Pérez',
    materno: 'Soto',
    username: 'aperez',
    rol: 'estudiante',
    estado: true,
  };

  beforeEach(async () => {
    queryMock = jest.fn().mockResolvedValue([filaAna]);
    administradorRepo = {
      findOne: jest.fn().mockResolvedValue({ idNivel: 1 }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsuarioBuscarService,
        {
          provide: DataSource,
          useValue: { query: queryMock },
        },
        {
          provide: getRepositoryToken(Administrador),
          useValue: administradorRepo,
        },
      ],
    }).compile();

    service = module.get(UsuarioBuscarService);
  });

  it.each(['Pérez, Ana', 'Ana Pérez', 'perez ana', 'PEREZ'])(
    'encuentra con consulta «%s»',
    async (q) => {
      const res = await service.buscar(1, q, 8);
      expect(res).toHaveLength(1);
      expect(res[0].nombre).toBe('Ana');
      expect(queryMock).toHaveBeenCalled();
      const call = queryMock.mock.calls[0] as [string, unknown[]] | undefined;
      const sql = String(call?.[0]);
      expect(sql).toContain('translate(lower');
      expect(sql).toContain(' AND ');
    },
  );

  it('token inexistente devuelve lista vacía vía query', async () => {
    queryMock.mockResolvedValueOnce([]);
    const res = await service.buscar(1, 'zzzztoken', 8);
    expect(res).toEqual([]);
  });

  it('sin nivel asignado lanza Forbidden', async () => {
    administradorRepo.findOne.mockResolvedValueOnce({ idNivel: null });
    await expect(service.buscar(1, 'ana', 8)).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });

  it('filtra por idNivel del administrador en parámetros', async () => {
    administradorRepo.findOne.mockResolvedValueOnce({ idNivel: 2 });
    await service.buscar(99, 'perez', 8);
    const call = queryMock.mock.calls[0] as [string, unknown[]] | undefined;
    const params = call?.[1] ?? [];
    expect(params).toContain(2);
  });
});
