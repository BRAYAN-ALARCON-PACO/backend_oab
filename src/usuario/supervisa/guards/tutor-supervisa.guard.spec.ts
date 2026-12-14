import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ExecutionContext } from '@nestjs/common/interfaces';
import { AccionLog } from '../../../common/enums/accion-log.enum';
import { NombreRol } from '../../../common/enums/nombre-rol.enum';
import { LogActividadService } from '../../../log-actividad/log-actividad.service';
import { SupervisaService } from '../supervisa.service';
import { TutorSupervisaGuard } from './tutor-supervisa.guard';

describe('TutorSupervisaGuard', () => {
  let guard: TutorSupervisaGuard;
  let supervisaService: jest.Mocked<
    Pick<SupervisaService, 'assertTutorSupervisa'>
  >;
  let logActividadService: jest.Mocked<Pick<LogActividadService, 'registrar'>>;

  const crearContexto = (
    params: Record<string, string>,
    user?: {
      idUsuario: number;
      rol: string;
    },
  ): ExecutionContext => {
    const request = {
      params,
      user,
    };
    return {
      switchToHttp: () => ({
        getRequest: () => request,
      }),
    } as ExecutionContext;
  };

  beforeEach(() => {
    supervisaService = {
      assertTutorSupervisa: jest.fn(),
    };
    logActividadService = {
      registrar: jest.fn(),
    };
    guard = new TutorSupervisaGuard(
      supervisaService as unknown as SupervisaService,
      logActividadService as unknown as LogActividadService,
    );
  });

  it('rechaza sin usuario autenticado', async () => {
    await expect(
      guard.canActivate(crearContexto({ idEstudiante: '5' })),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rechaza rol distinto de tutor', async () => {
    await expect(
      guard.canActivate(
        crearContexto(
          { idEstudiante: '5' },
          { idUsuario: 1, rol: NombreRol.DOCENTE },
        ),
      ),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('rechaza idEstudiante no numérico o no positivo', async () => {
    const usuario = { idUsuario: 10, rol: NombreRol.TUTOR };
    await expect(
      guard.canActivate(crearContexto({ idEstudiante: 'abc' }, usuario)),
    ).rejects.toBeInstanceOf(BadRequestException);
    await expect(
      guard.canActivate(crearContexto({ idEstudiante: '0' }, usuario)),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(supervisaService.assertTutorSupervisa).not.toHaveBeenCalled();
  });

  it('permite acceso cuando assertTutorSupervisa resuelve', async () => {
    supervisaService.assertTutorSupervisa.mockResolvedValue(undefined);
    const usuario = { idUsuario: 10, rol: NombreRol.TUTOR };
    await expect(
      guard.canActivate(crearContexto({ idEstudiante: '42' }, usuario)),
    ).resolves.toBe(true);
    expect(supervisaService.assertTutorSupervisa).toHaveBeenCalledWith(10, 42);
  });

  it('registra intento denegado y relanza NotFound', async () => {
    supervisaService.assertTutorSupervisa.mockRejectedValue(
      new NotFoundException('Estudiante no encontrado'),
    );
    const usuario = { idUsuario: 10, rol: NombreRol.TUTOR };
    await expect(
      guard.canActivate(crearContexto({ idEstudiante: '99' }, usuario)),
    ).rejects.toBeInstanceOf(NotFoundException);
    expect(logActividadService.registrar).toHaveBeenCalledWith({
      idUsuario: 10,
      accion: AccionLog.TUTOR_ACCESO_ESTUDIANTE_DENEGADO,
      detalle: 'idEstudiante=99',
    });
  });
});
