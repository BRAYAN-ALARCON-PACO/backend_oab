import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Administrador } from '../../usuario/administrador/entities/administrador.entity';
import { Tutor } from '../../usuario/tutor/entities/tutor.entity';
import { Permiso } from './entities/permiso.entity';
import { PermisoService } from './permiso.service';

describe('PermisoService', () => {
  let service: PermisoService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PermisoService,
        { provide: getRepositoryToken(Permiso), useValue: {} },
        { provide: getRepositoryToken(Tutor), useValue: {} },
        { provide: getRepositoryToken(Administrador), useValue: {} },
      ],
    }).compile();

    service = module.get<PermisoService>(PermisoService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
