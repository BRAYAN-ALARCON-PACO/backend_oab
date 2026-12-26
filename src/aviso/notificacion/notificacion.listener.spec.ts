import { Test, TestingModule } from '@nestjs/testing';
import { TipoNotificacion } from './enums/tipo-notificacion.enum';
import { DestinatariosService } from './destinatarios.service';
import { NotificacionListener } from './notificacion.listener';
import { NotificacionService } from './notificacion.service';

describe('NotificacionListener', () => {
  let listener: NotificacionListener;
  let notificar: jest.Mock;
  let tutoresDeEstudiante: jest.Mock;
  let nombreEstudiantePorIdUsuario: jest.Mock;

  beforeEach(async () => {
    notificar = jest.fn().mockResolvedValue([]);
    tutoresDeEstudiante = jest.fn().mockResolvedValue([401, 402]);
    nombreEstudiantePorIdUsuario = jest.fn().mockResolvedValue('Juan Pérez');

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificacionListener,
        {
          provide: NotificacionService,
          useValue: { notificar },
        },
        {
          provide: DestinatariosService,
          useValue: {
            tutoresDeEstudiante,
            nombreEstudiantePorIdUsuario,
          },
        },
      ],
    }).compile();

    listener = module.get(NotificacionListener);
  });

  it('onAsistenciaFalta: idReferencia es idAsistencia y dedupePorDia', async () => {
    const payload = {
      idAsistencia: 88,
      idUsuarioEstudiante: 102,
      fecha: '2026-03-15',
    };

    await listener.onAsistenciaFalta(payload);

    expect(tutoresDeEstudiante).toHaveBeenCalledWith(102);
    expect(notificar).toHaveBeenCalledWith(
      [401, 402],
      expect.objectContaining({
        tipo: TipoNotificacion.ASISTENCIA,
        idReferencia: 88,
        dedupePorDia: true,
      }),
    );
  });
});
