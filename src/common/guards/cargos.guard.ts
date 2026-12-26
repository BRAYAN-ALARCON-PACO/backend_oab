import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { CARGOS_KEY } from '../decorators/cargos.decorator';
import { CargoAdministrador } from '../enums/cargo-administrador.enum';
import { NombreRol } from '../enums/nombre-rol.enum';
import { UsuarioAutenticado } from '../interfaces/usuario-autenticado.interface';

@Injectable()
export class CargosGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const cargosRequeridos = this.reflector.getAllAndOverride<
      CargoAdministrador[]
    >(CARGOS_KEY, [context.getHandler(), context.getClass()]);
    if (!cargosRequeridos?.length) {
      return true;
    }

    const request = context
      .switchToHttp()
      .getRequest<Request & { user?: UsuarioAutenticado }>();
    const user = request.user;
    if (!user || user.rol !== NombreRol.ADMINISTRADOR) {
      throw new ForbiddenException(
        'No tiene permiso para acceder a este recurso',
      );
    }
    const cargo = user.cargoAdministrador;
    if (!cargo || !cargosRequeridos.includes(cargo)) {
      throw new ForbiddenException(
        'Su cargo administrativo no tiene permiso para esta acción',
      );
    }
    return true;
  }
}
