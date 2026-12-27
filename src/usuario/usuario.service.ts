import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcrypt';
import { EntityManager, Repository } from 'typeorm';
import { BCRYPT_ROUNDS } from '../common/constants/auth.constants';
import { AccionLog } from '../common/enums/accion-log.enum';
import { NombreRol } from '../common/enums/nombre-rol.enum';
import { esViolacionUnica } from '../common/utils/db-error';
import { generarPasswordTemporal } from '../common/utils/password.util';
import { LogActividadService } from '../log-actividad/log-actividad.service';
import { Rol } from '../rol/entities/rol.entity';
import { ActualizarUsuarioDto, CrearUsuarioDto } from './dto/usuario.dto';
import { Usuario } from './entities/usuario.entity';
import { usuarioPublico } from './usuario-publico';

const RELACIONES_USUARIO = {
  rol: true,
  administrador: { nivel: true },
  docente: true,
  estudiante: true,
  tutor: true,
  psicologo: true,
} as const;

@Injectable()
export class UsuarioService {
  constructor(
    @InjectRepository(Usuario)
    private readonly usuarioRepo: Repository<Usuario>,
    private readonly logActividad: LogActividadService,
  ) {}

  async crearUsuario(
    manager: EntityManager,
    datos: CrearUsuarioDto,
    nombreRol: NombreRol,
  ): Promise<{ usuario: Usuario; passwordTemporal: string }> {
    const rol = await manager.findOne(Rol, { where: { nombre: nombreRol } });
    if (!rol || !rol.activo) {
      throw new BadRequestException(
        `El rol ${nombreRol} no existe o está inactivo`,
      );
    }

    const username = datos.username.trim().toLowerCase();
    const ci = datos.ci.trim().toUpperCase();
    await this.assertUnicos(manager, username, ci);

    const passwordTemporal = generarPasswordTemporal();
    const usuario = manager.create(Usuario, {
      nombre: datos.nombre.trim(),
      paterno: datos.paterno.trim(),
      materno: datos.materno?.trim() || null,
      username,
      password: await bcrypt.hash(passwordTemporal, BCRYPT_ROUNDS),
      ci,
      cambioPswd: true,
      rol,
    });

    try {
      const guardado = await manager.save(usuario);
      return { usuario: guardado, passwordTemporal };
    } catch (error) {
      if (esViolacionUnica(error)) {
        throw new ConflictException('El username o el CI ya están registrados');
      }
      throw error;
    }
  }

  async aplicarCambios(
    manager: EntityManager,
    usuario: Usuario,
    datos: ActualizarUsuarioDto,
  ): Promise<Usuario> {
    if (datos.username !== undefined) {
      const username = datos.username.trim().toLowerCase();
      const otro = await manager.findOne(Usuario, { where: { username } });
      if (otro && otro.idUsuario !== usuario.idUsuario) {
        throw new ConflictException('El username ya está registrado');
      }
      usuario.username = username;
    }
    if (datos.ci !== undefined) {
      const ci = datos.ci.trim().toUpperCase();
      const otro = await manager.findOne(Usuario, { where: { ci } });
      if (otro && otro.idUsuario !== usuario.idUsuario) {
        throw new ConflictException('El CI ya está registrado');
      }
      usuario.ci = ci;
    }
    if (datos.nombre !== undefined) {
      usuario.nombre = datos.nombre.trim();
    }
    if (datos.paterno !== undefined) {
      usuario.paterno = datos.paterno.trim();
    }
    if (datos.materno !== undefined) {
      usuario.materno = datos.materno?.trim() || null;
    }
    try {
      return await manager.save(usuario);
    } catch (error) {
      if (esViolacionUnica(error)) {
        throw new ConflictException('El username o el CI ya están registrados');
      }
      throw error;
    }
  }

  async actualizarEstado(
    idUsuario: number,
    estado: boolean,
    actor: { idUsuario: number },
  ) {
    if (idUsuario === actor.idUsuario && !estado) {
      throw new ForbiddenException('No puede desactivar su propia cuenta');
    }
    const usuario = await this.buscarPorId(idUsuario);
    const eraActivo = usuario.estado !== false;
    if (
      !estado &&
      (usuario.rol.nombre as NombreRol) === NombreRol.ADMINISTRADOR &&
      eraActivo
    ) {
      const activos = await this.usuarioRepo.count({
        where: {
          estado: true,
          rol: { nombre: NombreRol.ADMINISTRADOR },
        },
      });
      if (activos <= 1) {
        throw new ForbiddenException(
          'Debe haber al menos un administrador activo',
        );
      }
    }
    usuario.estado = estado;
    await this.usuarioRepo.save(usuario);
    const afectado = await this.buscarPorId(idUsuario);
    this.logActividad.registrar({
      idUsuario: actor.idUsuario,
      accion: estado ? AccionLog.ACTIVAR_USUARIO : AccionLog.DESACTIVAR_USUARIO,
      detalle: `Usuario afectado id=${afectado.idUsuario} username=${afectado.username}`,
    });
    return usuarioPublico(afectado);
  }

  listar() {
    return this.usuarioRepo
      .find({
        relations: RELACIONES_USUARIO,
        order: { idUsuario: 'ASC' },
      })
      .then((lista) => lista.map((item) => usuarioPublico(item)));
  }

  async obtener(idUsuario: number) {
    const usuario = await this.buscarPorId(idUsuario);
    return usuarioPublico(usuario);
  }

  async actualizar(idUsuario: number, dto: ActualizarUsuarioDto) {
    const actualizado = await this.usuarioRepo.manager.transaction(
      async (manager) => {
        const usuario = await manager.findOne(Usuario, {
          where: { idUsuario },
          relations: RELACIONES_USUARIO,
        });
        if (!usuario) {
          throw new NotFoundException('Usuario no encontrado');
        }
        return this.aplicarCambios(manager, usuario, dto);
      },
    );
    return this.obtener(actualizado.idUsuario);
  }

  async resetearPassword(idUsuario: number, actor: { idUsuario: number }) {
    const afectado = await this.buscarPorId(idUsuario);
    const passwordTemporal = generarPasswordTemporal();
    await this.usuarioRepo.update(idUsuario, {
      password: await bcrypt.hash(passwordTemporal, BCRYPT_ROUNDS),
      cambioPswd: true,
    });
    this.logActividad.registrar({
      idUsuario: actor.idUsuario,
      accion: AccionLog.RESET_PASSWORD,
      detalle: `Usuario afectado id=${afectado.idUsuario} username=${afectado.username}`,
    });
    return {
      message:
        'Contraseña temporal generada. Entréguesela al usuario; no se vuelve a mostrar.',
      passwordTemporal,
    };
  }

  async cambiarPassword(
    idUsuario: number,
    passwordActual: string,
    passwordNueva: string,
  ) {
    const usuario = await this.usuarioRepo
      .createQueryBuilder('usuario')
      .addSelect('usuario.password')
      .where('usuario.idUsuario = :idUsuario', { idUsuario })
      .getOne();
    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }
    const actualValida = await bcrypt.compare(passwordActual, usuario.password);
    if (!actualValida) {
      throw new UnauthorizedException('La contraseña actual no es correcta');
    }
    const esLaMisma = await bcrypt.compare(passwordNueva, usuario.password);
    if (esLaMisma) {
      throw new BadRequestException(
        'La nueva contraseña debe ser distinta a la actual',
      );
    }
    await this.usuarioRepo.update(idUsuario, {
      password: await bcrypt.hash(passwordNueva, BCRYPT_ROUNDS),
      cambioPswd: false,
    });
    this.logActividad.registrar({
      idUsuario,
      accion: AccionLog.CAMBIO_PASSWORD,
      detalle: 'El usuario cambió su contraseña',
    });
    return { message: 'Contraseña actualizada' };
  }

  buscarPorUsernameConPassword(username: string): Promise<Usuario | null> {
    return this.usuarioRepo
      .createQueryBuilder('usuario')
      .addSelect('usuario.password')
      .leftJoinAndSelect('usuario.rol', 'rol')
      .where('usuario.username = :username', {
        username: username.trim().toLowerCase(),
      })
      .getOne();
  }

  buscarParaAutenticacion(idUsuario: number): Promise<Usuario | null> {
    return this.usuarioRepo.findOne({
      where: { idUsuario },
      relations: {
        rol: true,
        administrador: true,
        docente: true,
        estudiante: true,
        tutor: true,
        psicologo: true,
      },
    });
  }

  async buscarPorId(idUsuario: number): Promise<Usuario> {
    const usuario = await this.usuarioRepo.findOne({
      where: { idUsuario },
      relations: RELACIONES_USUARIO,
    });
    if (!usuario) {
      throw new NotFoundException('Usuario no encontrado');
    }
    return usuario;
  }

  private async assertUnicos(
    manager: EntityManager,
    username: string,
    ci: string,
  ): Promise<void> {
    const porUsername = await manager.findOne(Usuario, { where: { username } });
    if (porUsername) {
      throw new ConflictException('El username ya está registrado');
    }
    const porCi = await manager.findOne(Usuario, { where: { ci } });
    if (porCi) {
      throw new ConflictException('El CI ya está registrado');
    }
  }
}
