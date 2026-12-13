import { Test, TestingModule } from '@nestjs/testing';
import { AsociaController } from './asocia.controller';
import { AsociaService } from './asocia.service';

describe('AsociaController', () => {
  let controller: AsociaController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AsociaController],
      providers: [{ provide: AsociaService, useValue: {} }],
    }).compile();

    controller = module.get<AsociaController>(AsociaController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
