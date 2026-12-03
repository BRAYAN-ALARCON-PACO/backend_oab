import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { LogActividad } from './entities/log-actividad.entity';
import { LogActividadService } from './log-actividad.service';

describe('LogActividadService', () => {
  let service: LogActividadService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LogActividadService,
        { provide: getRepositoryToken(LogActividad), useValue: {} },
      ],
    }).compile();

    service = module.get<LogActividadService>(LogActividadService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
