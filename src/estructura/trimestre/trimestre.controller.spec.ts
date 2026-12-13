import { Test, TestingModule } from '@nestjs/testing';
import { TrimestreController } from './trimestre.controller';
import { TrimestreService } from './trimestre.service';

describe('TrimestreController', () => {
  let controller: TrimestreController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TrimestreController],
      providers: [{ provide: TrimestreService, useValue: {} }],
    }).compile();

    controller = module.get<TrimestreController>(TrimestreController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
