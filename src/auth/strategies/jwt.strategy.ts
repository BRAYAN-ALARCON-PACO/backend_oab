import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Request } from 'express';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ACCESS_TOKEN_COOKIE } from '../../common/constants/auth.constants';
import { CargoAdministrador } from '../../common/enums/cargo-administrador.enum';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { AccessPayload } from '../../common/interfaces/payload-jwt.interface';
import { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import { UsuarioService } from '../../usuario/usuario.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private readonly usuarioService: UsuarioService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        (request: Request) => {
          const token: unknown = request?.cookies?.[ACCESS_TOKEN_COOKIE];
          return typeof token === 'string' ? token : null;
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_ACCESS_SECRET'),
    });
  }

  async validate(payload: AccessPayload): Promise<UsuarioAutenticado> {
    if (!payload?.sub) {
      throw new UnauthorizedException('Token inválido o ausente');
    }
    const usuario = await this.usuarioService.buscarParaAutenticacion(
      payload.sub,
    );
    if (!usuario) {
      throw new UnauthorizedException('Token inválido o ausente');
    }
    if (!usuario.rol?.activo) {
      throw new UnauthorizedException('El rol del usuario está inactivo');
    }
    if (usuario.estado === false) {
      throw new UnauthorizedException('El usuario está inactivo');
    }
    const rol = usuario.rol.nombre as NombreRol;
    let cargoAdministrador: CargoAdministrador | undefined;
    if (rol === NombreRol.ADMINISTRADOR && usuario.administrador) {
      cargoAdministrador = usuario.administrador.cargo;
    }
    return {
      idUsuario: usuario.idUsuario,
      username: usuario.username,
      nombre: usuario.nombre,
      paterno: usuario.paterno,
      materno: usuario.materno,
      ci: usuario.ci,
      cambioPswd: usuario.cambioPswd,
      rol,
      cargoAdministrador,
    };
  }
}
