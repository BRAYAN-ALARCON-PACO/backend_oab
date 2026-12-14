import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { AccionLog } from '../../../common/enums/accion-log.enum';
import { NombreRol } from '../../../common/enums/nombre-rol.enum';
import { UsuarioAutenticado } from '../../../common/interfaces/usuario-autenticado.interface';
import { LogActividadService } from '../../../log-actividad/log-actividad.service';
import { SupervisaService } from '../supervisa.service';

const MENSAJE_ID_ESTUDIANTE_INVALIDO =
  'El identificador del estudiante debe ser un entero positivo';

@Injectable()
export class TutorSupervisaGuard implements CanActivate {
  constructor(
    private readonly supervisaService: SupervisaService,
    private readonly logActividadService: LogActividadService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: UsuarioAutenticado }>();
    const usuario = request.user;
    if (!usuario) {
      throw new UnauthorizedException('Token inválido o ausente');
    }
    if ((usuario.rol as NombreRol) !== NombreRol.TUTOR) {
      throw new ForbiddenException(
        'No tiene permiso para acceder a este recurso',
      );
    }

    const param = request.params.idEstudiante;
    const raw =
      typeof param === 'string'
        ? param
        : Array.isArray(param)
          ? param[0]
          : undefined;
    const idEstudiante = this.parseIdEstudiante(raw);

    try {
      await this.supervisaService.assertTutorSupervisa(
        usuario.idUsuario,
        idEstudiante,
      );
      return true;
    } catch (error) {
      if (error instanceof NotFoundException) {
        this.logActividadService.registrar({
          idUsuario: usuario.idUsuario,
          accion: AccionLog.TUTOR_ACCESO_ESTUDIANTE_DENEGADO,
          detalle: `idEstudiante=${idEstudiante}`,
        });
      }
      throw error;
    }
  }

  private parseIdEstudiante(raw: string | undefined): number {
    if (raw === undefined || raw === '') {
      throw new BadRequestException(MENSAJE_ID_ESTUDIANTE_INVALIDO);
    }
    const parsed = Number(raw);
    if (!Number.isInteger(parsed) || parsed <= 0) {
      throw new BadRequestException(MENSAJE_ID_ESTUDIANTE_INVALIDO);
    }
    return parsed;
  }
}
