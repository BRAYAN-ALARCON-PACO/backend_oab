import { Test, TestingModule } from '@nestjs/testing';
import { OtorgaController } from './otorga.controller';
import { OtorgaService } from './otorga.service';

describe('OtorgaController', () => {
  let controller: OtorgaController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OtorgaController],
      providers: [{ provide: OtorgaService, useValue: {} }],
    }).compile();

    controller = module.get<OtorgaController>(OtorgaController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
