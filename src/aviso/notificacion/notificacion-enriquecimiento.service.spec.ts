import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Alerta } from '../../comunicacion/alerta/entities/alerta.entity';
import { Asistencia } from '../../comunicacion/asistencia/entities/asistencia.entity';
import { Citacion } from '../../comunicacion/citacion/entities/citacion.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { InformeVocacional } from '../../orientacion/informe_vocacional/entities/informe_vocacional.entity';
import { Notificacion } from './entities/notificacion.entity';
import { TipoNotificacion } from './enums/tipo-notificacion.enum';
import { NotificacionEnriquecimientoService } from './notificacion-enriquecimiento.service';

describe('NotificacionEnriquecimientoService', () => {
  let service: NotificacionEnriquecimientoService;
  const asistenciaRepo = { find: jest.fn() };

  beforeEach(async () => {
    asistenciaRepo.find.mockReset();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificacionEnriquecimientoService,
        { provide: getRepositoryToken(Alerta), useValue: { find: jest.fn() } },
        {
          provide: getRepositoryToken(Citacion),
          useValue: { find: jest.fn() },
        },
        {
          provide: getRepositoryToken(Inscripcion),
          useValue: { find: jest.fn() },
        },
        { provide: getRepositoryToken(Asistencia), useValue: asistenciaRepo },
        {
          provide: getRepositoryToken(InformeVocacional),
          useValue: { find: jest.fn() },
        },
      ],
    }).compile();

    service = module.get(NotificacionEnriquecimientoService);
  });

  it('enriquecer ASISTENCIA: resuelve idUsuarioEstudiante desde idAsistencia', async () => {
    asistenciaRepo.find.mockResolvedValue([
      { idAsistencia: 88, idUsuarioEstudiante: 102 },
    ]);

    const items = [
      {
        idNotificacion: 1,
        tipo: TipoNotificacion.ASISTENCIA,
        titulo: 'Falta',
        fecha: '2026-03-15',
        mensaje: 'msg',
        esLeida: false,
        idReferencia: 88,
        idUsuario: 401,
      },
    ] as Notificacion[];

    const out = await service.enriquecer(items);

    expect(asistenciaRepo.find).toHaveBeenCalled();
    expect(out[0].idReferencia).toBe(88);
    expect(out[0].idUsuarioEstudiante).toBe(102);
  });
});
