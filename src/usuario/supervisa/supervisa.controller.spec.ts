import { Test, TestingModule } from '@nestjs/testing';
import { TutorSupervisaGuard } from './guards/tutor-supervisa.guard';
import { SupervisaController } from './supervisa.controller';
import { SupervisaService } from './supervisa.service';
import { SupervisaTutorDashboardService } from './supervisa-tutor-dashboard.service';

describe('SupervisaController', () => {
  let controller: SupervisaController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SupervisaController],
      providers: [
        { provide: SupervisaService, useValue: {} },
        { provide: SupervisaTutorDashboardService, useValue: {} },
      ],
    })
      .overrideGuard(TutorSupervisaGuard)
      .useValue({ canActivate: jest.fn(() => true) })
      .compile();

    controller = module.get<SupervisaController>(SupervisaController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
