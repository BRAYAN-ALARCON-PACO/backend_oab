import { Test, TestingModule } from '@nestjs/testing';
import { AsesoraController } from './asesora.controller';
import { AsesoraService } from './asesora.service';

describe('AsesoraController', () => {
  let controller: AsesoraController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AsesoraController],
      providers: [{ provide: AsesoraService, useValue: {} }],
    }).compile();

    controller = module.get<AsesoraController>(AsesoraController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
