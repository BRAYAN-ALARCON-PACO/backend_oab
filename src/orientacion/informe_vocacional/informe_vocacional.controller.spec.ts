import { Test, TestingModule } from '@nestjs/testing';
import { InformeVocacionalController } from './informe_vocacional.controller';
import { InformeVocacionalService } from './informe_vocacional.service';

describe('InformeVocacionalController', () => {
  let controller: InformeVocacionalController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [InformeVocacionalController],
      providers: [{ provide: InformeVocacionalService, useValue: {} }],
    }).compile();

    controller = module.get<InformeVocacionalController>(
      InformeVocacionalController,
    );
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
