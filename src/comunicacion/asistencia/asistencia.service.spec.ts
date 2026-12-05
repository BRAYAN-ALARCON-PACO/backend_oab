import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Estudiante } from '../../usuario/estudiante/entities/estudiante.entity';
import { Supervisa } from '../../usuario/supervisa/entities/supervisa.entity';
import { Permiso } from '../permiso/entities/permiso.entity';
import { Asistencia } from './entities/asistencia.entity';
import { AsistenciaService } from './asistencia.service';

describe('AsistenciaService', () => {
  let service: AsistenciaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AsistenciaService,
        { provide: getRepositoryToken(Asistencia), useValue: {} },
        { provide: getRepositoryToken(Estudiante), useValue: {} },
        { provide: getRepositoryToken(Permiso), useValue: {} },
        { provide: getRepositoryToken(Supervisa), useValue: {} },
      ],
    }).compile();

    service = module.get<AsistenciaService>(AsistenciaService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});