import { Test, TestingModule } from '@nestjs/testing';
import { ApoyaController } from './apoya.controller';
import { ApoyaService } from './apoya.service';

describe('ApoyaController', () => {
  let controller: ApoyaController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ApoyaController],
      providers: [{ provide: ApoyaService, useValue: {} }],
    }).compile();

    controller = module.get<ApoyaController>(ApoyaController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
