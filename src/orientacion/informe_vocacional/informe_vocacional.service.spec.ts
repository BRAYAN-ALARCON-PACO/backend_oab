import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Administrador } from '../../usuario/administrador/entities/administrador.entity';
import { Estudiante } from '../../usuario/estudiante/entities/estudiante.entity';
import { InformeVocacional } from './entities/informe_vocacional.entity';
import { provideEventEmitterMock } from '../../test/mocks/event-emitter.mock';
import { Psicologo } from '../../usuario/psicologo/entities/psicologo.entity';
import { InformeVocacionalService } from './informe_vocacional.service';

describe('InformeVocacionalService', () => {
  let service: InformeVocacionalService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InformeVocacionalService,
        { provide: getRepositoryToken(InformeVocacional), useValue: {} },
        { provide: getRepositoryToken(Estudiante), useValue: {} },
        { provide: getRepositoryToken(Administrador), useValue: {} },
        { provide: getRepositoryToken(Psicologo), useValue: {} },
        provideEventEmitterMock(),
      ],
    }).compile();

    service = module.get<InformeVocacionalService>(InformeVocacionalService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
