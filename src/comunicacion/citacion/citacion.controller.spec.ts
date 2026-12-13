import { Test, TestingModule } from '@nestjs/testing';
import { CitacionController } from './citacion.controller';
import { CitacionService } from './citacion.service';

describe('CitacionController', () => {
  let controller: CitacionController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CitacionController],
      providers: [{ provide: CitacionService, useValue: {} }],
    }).compile();

    controller = module.get<CitacionController>(CitacionController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
