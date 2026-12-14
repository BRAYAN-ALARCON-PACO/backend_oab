import { Test, TestingModule } from '@nestjs/testing';
import { DictaController } from './dicta.controller';
import { DictaService } from './dicta.service';

describe('DictaController', () => {
  let controller: DictaController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DictaController],
      providers: [{ provide: DictaService, useValue: {} }],
    }).compile();

    controller = module.get<DictaController>(DictaController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
