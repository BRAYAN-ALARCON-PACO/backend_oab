import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { Alerta } from '../../comunicacion/alerta/entities/alerta.entity';
import { Asistencia } from '../../comunicacion/asistencia/entities/asistencia.entity';
import { Citacion } from '../../comunicacion/citacion/entities/citacion.entity';
import { PermisoService } from '../../comunicacion/permiso/permiso.service';
import { NotificacionService } from '../../aviso/notificacion/notificacion.service';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { Supervisa } from '../supervisa/entities/supervisa.entity';
import { DocenteContextService } from './docente-context.service';
import { DocentePanelService } from './docente-panel.service';

describe('DocentePanelService.buscarEstudiantes', () => {
  let service: DocentePanelService;
  let queryMock: jest.Mock;
  let contexto: {
    resolveGestion: jest.Mock;
    paralelosDocenteGestion: jest.Mock;
  };

  const filaEst = {
    id_usuario_estudiante: 5,
    nombre: 'Ana',
    paterno: 'Pérez',
    materno: 'Soto',
    id_grado: 1,
    id_paralelo: 1,
    grado: '1ro',
    paralelo: 'A',
  };

  beforeEach(async () => {
    queryMock = jest.fn().mockResolvedValue([filaEst]);
    contexto = {
      resolveGestion: jest.fn().mockReturnValue(2025),
      paralelosDocenteGestion: jest
        .fn()
        .mockResolvedValue([{ idGrado: 1, idParalelo: 1 }]),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DocentePanelService,
        { provide: DataSource, useValue: { query: queryMock } },
        { provide: DocenteContextService, useValue: contexto },
        { provide: PermisoService, useValue: {} },
        { provide: NotificacionService, useValue: {} },
        { provide: getRepositoryToken(Inscripcion), useValue: {} },
        { provide: getRepositoryToken(Alerta), useValue: {} },
        { provide: getRepositoryToken(Citacion), useValue: {} },
        { provide: getRepositoryToken(Asistencia), useValue: {} },
        { provide: getRepositoryToken(Supervisa), useValue: {} },
      ],
    }).compile();

    service = module.get(DocentePanelService);
  });

  it.each(['Ana Pérez', 'Pérez, Ana', 'perez ana', 'PEREZ'])(
    'encuentra estudiante con «%s»',
    async (q) => {
      const res = await service.buscarEstudiantes(1, q, 8);
      expect(res).toHaveLength(1);
      expect(res[0].nombre).toBe('Ana');
    },
  );

  it('sin paralelos del docente no consulta', async () => {
    contexto.paralelosDocenteGestion.mockResolvedValueOnce([]);
    const res = await service.buscarEstudiantes(1, 'ana', 8);
    expect(res).toEqual([]);
    expect(queryMock).not.toHaveBeenCalled();
  });

  it('restringe SQL a paralelos del docente', async () => {
    await service.buscarEstudiantes(1, 'ana', 8);
    const call = queryMock.mock.calls[0] as [string, unknown[]] | undefined;
    const sql = String(call?.[0]);
    expect(sql).toContain('ins.id_grado');
    expect(sql).toContain('ACTIVA');
  });
});
