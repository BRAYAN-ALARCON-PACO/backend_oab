import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Administrador } from '../../usuario/administrador/entities/administrador.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { Grado } from '../../estructura/grado/entities/grado.entity';
import { Paralelo } from '../../estructura/paralelo/entities/paralelo.entity';
import { provideEventEmitterMock } from '../../test/mocks/event-emitter.mock';
import { SupervisaService } from '../../usuario/supervisa/supervisa.service';
import { Tutor } from '../../usuario/tutor/entities/tutor.entity';
import { Asistencia } from '../asistencia/entities/asistencia.entity';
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
        { provide: getRepositoryToken(Asistencia), useValue: {} },
        { provide: getRepositoryToken(Inscripcion), useValue: {} },
        { provide: getRepositoryToken(Paralelo), useValue: {} },
        { provide: getRepositoryToken(Grado), useValue: {} },
        { provide: SupervisaService, useValue: {} },
        provideEventEmitterMock(),
      ],
    }).compile();

    service = module.get<PermisoService>(PermisoService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
