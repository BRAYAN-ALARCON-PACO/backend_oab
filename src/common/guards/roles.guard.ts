import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { PERMITIR_CON_CAMBIO_PASSWORD } from '../decorators/permitir-con-cambio-password.decorator';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { NombreRol } from '../enums/nombre-rol.enum';
import { UsuarioAutenticado } from '../interfaces/usuario-autenticado.interface';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: UsuarioAutenticado }>();
    const user = request.user;
    if (!user) {
      throw new UnauthorizedException('Token inválido o ausente');
    }

    if (user.cambioPswd) {
      const permitido = this.reflector.getAllAndOverride<boolean>(
        PERMITIR_CON_CAMBIO_PASSWORD,
        [context.getHandler(), context.getClass()],
      );
      if (!permitido) {
        throw new ForbiddenException(
          'Debe cambiar su contraseña antes de continuar',
        );
      }
    }

    const rolesRequeridos = this.reflector.getAllAndOverride<NombreRol[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!rolesRequeridos?.length) {
      return true;
    }
    if (!rolesRequeridos.includes(user.rol)) {
      throw new ForbiddenException(
        'No tiene permiso para acceder a este recurso',
      );
    }
    return true;
  }
}
