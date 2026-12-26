import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { Request } from 'express';
import { AccionLog } from '../enums/accion-log.enum';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { Reflector } from '@nestjs/core';
import { LogActividadService } from '../../log-actividad/log-actividad.service';
import { UsuarioAutenticado } from '../interfaces/usuario-autenticado.interface';
import { pathHttpSinPrefijoApi } from '../constants/api.constants';

@Injectable()
export class AuditoriaInterceptor implements NestInterceptor {
  constructor(
    private readonly reflector: Reflector,
    private readonly logActividad: LogActividadService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') {
      return next.handle();
    }

    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: UsuarioAutenticado }>();
    const method = request.method?.toUpperCase() ?? 'GET';
    const path = pathHttpSinPrefijoApi(request.path || request.url || '/');
    const user = request.user;

    const accion = this.resolverAccion(method);
    if (!accion || isPublic || !user) {
      return next.handle();
    }

    const entidad = this.inferirEntidad(path);
    const idEntidad = this.extraerIdEntidad(path);

    return next.handle().pipe(
      tap(() => {
        this.logActividad.registrar({
          idUsuario: user.idUsuario,
          accion,
          detalle: `${method} ${path}`.slice(0, 2000),
          entidad,
          idEntidad,
        });
      }),
    );
  }

  private resolverAccion(method: string): AccionLog | null {
    switch (method) {
      case 'POST':
        return AccionLog.CREACION;
      case 'PATCH':
      case 'PUT':
        return AccionLog.ACTUALIZACION;
      case 'DELETE':
        return AccionLog.ELIMINACION;
      default:
        return null;
    }
  }

  private inferirEntidad(path: string): string | null {
    const segmentos = path.split('/').filter(Boolean);
    if (!segmentos.length) {
      return null;
    }
    return segmentos[0].replace(/-/g, '_').slice(0, 80);
  }

  private extraerIdEntidad(path: string): number | null {
    const match = path.match(/\/(\d+)(?:\/|$)/);
    if (!match) {
      return null;
    }
    const n = Number(match[1]);
    return Number.isFinite(n) ? n : null;
  }
}
