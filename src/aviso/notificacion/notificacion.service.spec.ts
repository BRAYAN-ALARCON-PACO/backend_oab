import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Usuario } from '../../usuario/entities/usuario.entity';
import { Notificacion } from './entities/notificacion.entity';
import { NotificacionService } from './notificacion.service';

describe('NotificacionService', () => {
  let service: NotificacionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificacionService,
        { provide: getRepositoryToken(Notificacion), useValue: {} },
        { provide: getRepositoryToken(Usuario), useValue: {} },
      ],
    }).compile();

    service = module.get<NotificacionService>(NotificacionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
