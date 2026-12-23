import { Test, TestingModule } from '@nestjs/testing';
import { DocenteAsesoriaService } from './docente-asesoria.service';
import { DocenteCalificacionService } from './docente-calificacion.service';
import { DocentePanelService } from './docente-panel.service';
import { DocenteController } from './docente.controller';
import { DocenteService } from './docente.service';

describe('DocenteController', () => {
  let controller: DocenteController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DocenteController],
      providers: [
        { provide: DocenteService, useValue: {} },
        { provide: DocentePanelService, useValue: {} },
        { provide: DocenteCalificacionService, useValue: {} },
        { provide: DocenteAsesoriaService, useValue: {} },
      ],
    }).compile();

    controller = module.get<DocenteController>(DocenteController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
