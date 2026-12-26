import { EventEmitter2 } from '@nestjs/event-emitter';

export const eventEmitterMock = {
  emit: jest.fn(),
};

export const provideEventEmitterMock = () => ({
  provide: EventEmitter2,
  useValue: eventEmitterMock,
});
