import { Test, TestingModule } from '@nestjs/testing';
import { AlertaController } from './alerta.controller';
import { AlertaGeneracionAutomaticaService } from './alerta-generacion-automatica.service';
import { AlertaService } from './alerta.service';

describe('AlertaController', () => {
  let controller: AlertaController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AlertaController],
      providers: [
        { provide: AlertaService, useValue: {} },
        { provide: AlertaGeneracionAutomaticaService, useValue: {} },
      ],
    }).compile();

    controller = module.get<AlertaController>(AlertaController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
