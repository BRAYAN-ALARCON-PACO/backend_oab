import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  it('health delega en AppService', async () => {
    const health = jest.fn().mockResolvedValue({ status: 'ok' });
    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [{ provide: AppService, useValue: { health } }],
    }).compile();
    const controller = moduleRef.get<AppController>(AppController);
    await expect(controller.health()).resolves.toEqual({ status: 'ok' });
    expect(health).toHaveBeenCalled();
  });
});
