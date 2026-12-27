import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AdminContextService } from './admin-context.service';
import { Administrador } from '../usuario/administrador/entities/administrador.entity';
import { Nivel } from '../estructura/nivel/entities/nivel.entity';
import { Grado } from '../estructura/grado/entities/grado.entity';
import { Paralelo } from '../estructura/paralelo/entities/paralelo.entity';
import { Trimestre } from '../estructura/trimestre/entities/trimestre.entity';

describe('AdminContextService', () => {
  let service: AdminContextService;
  const administradorRepo = { findOne: jest.fn() };
  const nivelRepo = { find: jest.fn() };
  const gradoRepo = { find: jest.fn() };
  const paraleloRepo = { find: jest.fn() };
  const trimestreRepo = { find: jest.fn() };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        AdminContextService,
        {
          provide: getRepositoryToken(Administrador),
          useValue: administradorRepo,
        },
        { provide: getRepositoryToken(Nivel), useValue: nivelRepo },
        { provide: getRepositoryToken(Grado), useValue: gradoRepo },
        { provide: getRepositoryToken(Paralelo), useValue: paraleloRepo },
        { provide: getRepositoryToken(Trimestre), useValue: trimestreRepo },
      ],
    }).compile();
    service = module.get(AdminContextService);
    trimestreRepo.find.mockResolvedValue([]);
    gradoRepo.find.mockResolvedValue([]);
    paraleloRepo.find.mockResolvedValue([]);
  });

  it('miContexto incluye miNivel y filtra niveles', async () => {
    administradorRepo.findOne.mockResolvedValue({
      idNivel: 2,
      nivel: { idNivel: 2, nombre: 'Primaria', turno: 'MAÑANA' },
    });
    nivelRepo.find.mockResolvedValue([
      { idNivel: 1, nombre: 'Secundaria', turno: 'MAÑANA', activo: true },
      { idNivel: 2, nombre: 'Primaria', turno: 'MAÑANA', activo: true },
    ]);
    const ctx = await service.miContexto(99);
    expect(ctx.miNivel).toEqual({
      idNivel: 2,
      nombre: 'Primaria',
      turno: 'MAÑANA',
    });
    expect(ctx.niveles).toHaveLength(1);
    expect(ctx.niveles[0].idNivel).toBe(2);
  });

  it('miContexto sin nivel devuelve niveles vacíos', async () => {
    administradorRepo.findOne.mockResolvedValue({ idNivel: null, nivel: null });
    nivelRepo.find.mockResolvedValue([
      { idNivel: 1, nombre: 'Secundaria', turno: 'MAÑANA', activo: true },
    ]);
    const ctx = await service.miContexto(99);
    expect(ctx.miNivel).toBeNull();
    expect(ctx.niveles).toEqual([]);
  });
});
