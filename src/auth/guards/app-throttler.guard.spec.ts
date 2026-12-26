import { AppThrottlerGuard } from './app-throttler.guard';

describe('AppThrottlerGuard', () => {
  const guard = new AppThrottlerGuard({} as never, {} as never, {} as never);

  const getTracker = (req: Record<string, unknown>) =>
    (
      guard as unknown as {
        getTracker: (r: Record<string, unknown>) => Promise<string>;
      }
    ).getTracker(req);

  it('usa ip:username en POST /auth/login', async () => {
    const tracker = await getTracker({
      method: 'POST',
      path: '/api/v1/auth/login',
      ip: '1.2.3.4',
      body: { username: 'Admin' },
      socket: { remoteAddress: '1.2.3.4' },
    });
    expect(tracker).toBe('1.2.3.4:admin');
  });

  it('usa solo ip en otras rutas', async () => {
    const tracker = await getTracker({
      method: 'GET',
      path: '/api/v1/notificacion/mias',
      ip: '9.9.9.9',
      body: { username: 'x' },
      socket: { remoteAddress: '9.9.9.9' },
    });
    expect(tracker).toBe('9.9.9.9');
  });
});
