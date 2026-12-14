import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService, JwtSignOptions } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';
import { IsNull, Repository } from 'typeorm';
import { AccionLog } from '../common/enums/accion-log.enum';
import { LogActividadService } from '../log-actividad/log-actividad.service';
import { NombreRol } from '../common/enums/nombre-rol.enum';
import {
  AccessPayload,
  RefreshPayload,
} from '../common/interfaces/payload-jwt.interface';
import { UsuarioAutenticado } from '../common/interfaces/usuario-autenticado.interface';
import { AdministradorService } from '../usuario/administrador/administrador.service';
import { DocenteService } from '../usuario/docente/docente.service';
import { EstudianteService } from '../usuario/estudiante/estudiante.service';
import { TutorService } from '../usuario/tutor/tutor.service';
import { Usuario } from '../usuario/entities/usuario.entity';
import { usuarioPublico } from '../usuario/usuario-publico';
import { UsuarioService } from '../usuario/usuario.service';
import { RegisterDto } from './dto/auth.dto';
import { RefreshToken } from './entities/refresh-token.entity';
import { tiempoExpiracionMs } from './auth-cookie';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
    @InjectRepository(RefreshToken)
    private readonly refreshTokenRepo: Repository<RefreshToken>,
    private readonly usuarioService: UsuarioService,
    private readonly administradorService: AdministradorService,
    private readonly docenteService: DocenteService,
    private readonly estudianteService: EstudianteService,
    private readonly tutorService: TutorService,
    private readonly logActividad: LogActividadService,
  ) {}

  async validateUser(username: string, password: string): Promise<Usuario> {
    const usuario =
      await this.usuarioService.buscarPorUsernameConPassword(username);
    if (!usuario) {
      throw new UnauthorizedException('Credenciales inválidas');
    }
    const passwordValida = await bcrypt.compare(password, usuario.password);
    if (!passwordValida) {
      throw new UnauthorizedException('Credenciales inválidas');
    }
    if (!usuario.rol?.activo) {
      throw new UnauthorizedException('El rol del usuario está inactivo');
    }
    delete (usuario as { password?: string }).password;
    return usuario;
  }

  async login(usuario: Usuario) {
    const completo = await this.usuarioService.buscarPorId(usuario.idUsuario);
    this.logActividad.registrar({
      idUsuario: completo.idUsuario,
      accion: AccionLog.LOGIN,
      detalle: `Inicio de sesión de ${completo.username} (${completo.rol.nombre})`,
    });
    const tokens = await this.emitirTokens(completo);
    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      usuario: usuarioPublico(completo),
    };
  }

  async refresh(refreshToken: string) {
    const payload = await this.verificarRefreshJwt(refreshToken);
    if (!payload.jti) {
      throw new UnauthorizedException('Refresh token inválido');
    }

    const registro = await this.refreshTokenRepo.findOne({
      where: { jti: payload.jti },
    });

    if (!registro) {
      throw new UnauthorizedException('Refresh token inválido');
    }

    if (registro.revokedAt) {
      await this.revocarTodosLosRefreshDelUsuario(registro.idUsuario);
      throw new UnauthorizedException('Refresh token inválido');
    }

    if (registro.expiresAt.getTime() < Date.now()) {
      throw new UnauthorizedException('El refresh token expiró');
    }

    if (registro.idUsuario !== payload.sub) {
      throw new UnauthorizedException('Refresh token inválido');
    }

    const usuario = await this.usuarioService.buscarParaAutenticacion(
      payload.sub,
    );
    if (!usuario || !usuario.rol?.activo) {
      throw new UnauthorizedException('Refresh token inválido');
    }

    const ahora = new Date();
    registro.revokedAt = ahora;
    await this.refreshTokenRepo.save(registro);

    const completo = await this.usuarioService.buscarPorId(usuario.idUsuario);
    const tokens = await this.emitirTokens(completo);
    registro.replacedByJti = tokens.refreshJti;
    await this.refreshTokenRepo.save(registro);
    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      usuario: usuarioPublico(completo),
    };
  }

  async logout(usuario: UsuarioAutenticado, refreshToken?: string) {
    if (refreshToken) {
      await this.revocarRefreshSiValido(refreshToken, usuario.idUsuario);
    }
    this.logActividad.registrar({
      idUsuario: usuario.idUsuario,
      accion: AccionLog.LOGOUT,
      detalle: `Cierre de sesión de ${usuario.username}`,
    });
    return { message: 'Sesión cerrada' };
  }

  async perfil(idUsuario: number) {
    const usuario = await this.usuarioService.buscarPorId(idUsuario);
    return usuarioPublico(usuario);
  }

  cambiarPassword(
    idUsuario: number,
    passwordActual: string,
    passwordNueva: string,
  ) {
    return this.usuarioService.cambiarPassword(
      idUsuario,
      passwordActual,
      passwordNueva,
    );
  }

  registrar(dto: RegisterDto) {
    switch (dto.tipo) {
      case NombreRol.ADMINISTRADOR:
        return this.administradorService.crear({
          nombre: dto.nombre,
          paterno: dto.paterno,
          materno: dto.materno,
          username: dto.username,
          password: dto.password,
          ci: dto.ci,
          cargo: this.requerido(dto.cargo, 'El cargo es obligatorio'),
          descripcion: dto.descripcion,
        });
      case NombreRol.DOCENTE:
        return this.docenteService.crear({
          nombre: dto.nombre,
          paterno: dto.paterno,
          materno: dto.materno,
          username: dto.username,
          password: dto.password,
          ci: dto.ci,
          titulo: this.requerido(dto.titulo, 'El título es obligatorio'),
          especialidad: this.requerido(
            dto.especialidad,
            'La especialidad es obligatoria',
          ),
        });
      case NombreRol.ESTUDIANTE:
        return this.estudianteService.crear({
          nombre: dto.nombre,
          paterno: dto.paterno,
          materno: dto.materno,
          username: dto.username,
          password: dto.password,
          ci: dto.ci,
          fecNaci: this.requerido(
            dto.fecNaci,
            'La fecha de nacimiento es obligatoria',
          ),
          direccion: this.requerido(
            dto.direccion,
            'La dirección es obligatoria',
          ),
          rude: this.requerido(dto.rude, 'El RUDE es obligatorio'),
        });
      case NombreRol.TUTOR:
        return this.tutorService.crear({
          nombre: dto.nombre,
          paterno: dto.paterno,
          materno: dto.materno,
          username: dto.username,
          password: dto.password,
          ci: dto.ci,
          telefono: this.requerido(dto.telefono, 'El teléfono es obligatorio'),
          direccion: this.requerido(
            dto.direccion,
            'La dirección es obligatoria',
          ),
          contactoAdicional: dto.contactoAdicional,
        });
      default:
        throw new BadRequestException('Tipo de usuario no soportado');
    }
  }

  private async emitirTokens(usuario: Usuario) {
    const jti = randomUUID();
    const acceso: AccessPayload = {
      sub: usuario.idUsuario,
      username: usuario.username,
      rol: usuario.rol.nombre,
    };
    const refresco: RefreshPayload = { ...acceso, typ: 'refresh', jti };

    const expiresIn = this.config.get<string>('JWT_REFRESH_EXPIRES_IN') ?? '7d';
    const expiresAt = new Date(Date.now() + tiempoExpiracionMs(expiresIn));
    await this.refreshTokenRepo.save(
      this.refreshTokenRepo.create({
        jti,
        idUsuario: usuario.idUsuario,
        expiresAt,
        revokedAt: null,
        replacedByJti: null,
      }),
    );

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(acceso, this.opciones('JWT_ACCESS')),
      this.jwtService.signAsync(refresco, this.opciones('JWT_REFRESH')),
    ]);
    return { accessToken, refreshToken, refreshJti: jti };
  }

  private async verificarRefreshJwt(
    refreshToken: string,
  ): Promise<RefreshPayload> {
    try {
      const payload = await this.jwtService.verifyAsync<RefreshPayload>(
        refreshToken,
        { secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET') },
      );
      if (payload.typ !== 'refresh' || !payload.sub) {
        throw new UnauthorizedException('Refresh token inválido');
      }
      return payload;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      if (error instanceof Error && error.name === 'TokenExpiredError') {
        throw new UnauthorizedException('El refresh token expiró');
      }
      throw new UnauthorizedException('Refresh token inválido');
    }
  }

  private async revocarRefreshSiValido(
    refreshToken: string,
    idUsuario: number,
  ): Promise<void> {
    try {
      const payload = await this.verificarRefreshJwt(refreshToken);
      if (payload.sub !== idUsuario || !payload.jti) {
        return;
      }
      const registro = await this.refreshTokenRepo.findOne({
        where: { jti: payload.jti, idUsuario },
      });
      if (registro && !registro.revokedAt) {
        registro.revokedAt = new Date();
        await this.refreshTokenRepo.save(registro);
      }
    } catch {
      /* token ya inválido; logout sigue */
    }
  }

  private async revocarTodosLosRefreshDelUsuario(
    idUsuario: number,
  ): Promise<void> {
    const ahora = new Date();
    await this.refreshTokenRepo.update(
      { idUsuario, revokedAt: IsNull() },
      { revokedAt: ahora },
    );
  }

  private opciones(prefijo: 'JWT_ACCESS' | 'JWT_REFRESH'): JwtSignOptions {
    const expiresIn = (this.config.get<string>(`${prefijo}_EXPIRES_IN`) ??
      (prefijo === 'JWT_ACCESS' ? '15m' : '7d')) as JwtSignOptions['expiresIn'];
    return {
      secret: this.config.getOrThrow<string>(`${prefijo}_SECRET`),
      expiresIn,
    };
  }

  private requerido(valor: string | null | undefined, mensaje: string): string {
    if (!valor) {
      throw new BadRequestException(mensaje);
    }
    return valor;
  }
}
