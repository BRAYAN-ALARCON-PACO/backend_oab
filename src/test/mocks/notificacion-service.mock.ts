import { NotificacionService } from '../../aviso/notificacion/notificacion.service';

export const notificacionServiceMock = {
  crear: jest.fn().mockResolvedValue(null),
  crearParaVarios: jest.fn().mockResolvedValue([]),
  idsUsuariosActivosPorRol: jest.fn().mockResolvedValue([]),
};

export const provideNotificacionServiceMock = () => ({
  provide: NotificacionService,
  useValue: notificacionServiceMock,
});
