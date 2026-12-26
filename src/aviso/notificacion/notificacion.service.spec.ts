import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { Usuario } from '../../usuario/entities/usuario.entity';
import { Notificacion } from './entities/notificacion.entity';
import { NotificacionEnriquecimientoService } from './notificacion-enriquecimiento.service';
import { NotificacionService } from './notificacion.service';

describe('NotificacionService', () => {
  let service: NotificacionService;
  const getCount = jest.fn().mockResolvedValue(3);
  const andWhere = jest.fn().mockReturnThis();
  const qb = {
    where: jest.fn().mockReturnThis(),
    andWhere,
    orderBy: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    getMany: jest.fn().mockResolvedValue([]),
    getCount,
  };

  const usuario = {
    idUsuario: 7,
    rol: { nombre: NombreRol.ESTUDIANTE },
  };

  beforeEach(async () => {
    getCount.mockClear();
    andWhere.mockClear();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificacionService,
        {
          provide: getRepositoryToken(Notificacion),
          useValue: { createQueryBuilder: jest.fn().mockReturnValue(qb) },
        },
        { provide: getRepositoryToken(Usuario), useValue: {} },
        {
          provide: NotificacionEnriquecimientoService,
          useValue: { enriquecer: jest.fn().mockResolvedValue([]) },
        },
      ],
    }).compile();

    service = module.get(NotificacionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('contadorNoLeidas filtra no leídas', async () => {
    const contador = await service.contadorNoLeidas(usuario);
    expect(contador).toEqual({ noLeidas: 3 });
    expect(getCount).toHaveBeenCalled();
    expect(andWhere).toHaveBeenCalledWith('n.es_leida = false');
  });

  it('listarMias con soloNoLeidas aplica filtro de lectura', async () => {
    await service.listarMias(usuario, { soloNoLeidas: true, limit: 10 });
    expect(andWhere).toHaveBeenCalledWith('n.es_leida = false');
  });
});
