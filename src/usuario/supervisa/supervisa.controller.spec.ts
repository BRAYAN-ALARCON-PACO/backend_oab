import { Test, TestingModule } from '@nestjs/testing';
import { SupervisaController } from './supervisa.controller';
import { SupervisaService } from './supervisa.service';

describe('SupervisaController', () => {
  let controller: SupervisaController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SupervisaController],
      providers: [{ provide: SupervisaService, useValue: {} }],
    }).compile();

    controller = module.get<SupervisaController>(SupervisaController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});