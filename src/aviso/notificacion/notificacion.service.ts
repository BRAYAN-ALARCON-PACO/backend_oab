import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import {
  anioActualEnZonaLaPaz,
  anioDeCadenaFecha,
} from '../../common/utils/fecha-la-paz.util';
import { Usuario } from '../../usuario/entities/usuario.entity';
import {
  ActualizarNotificacionDto,
  CrearNotificacionDto,
} from './dto/notificacion.dto';
import { notificacionMiaPublico } from './dto/notificacion-mia-publico';
import {
  notificacionPublico,
  RELACIONES_NOTIFICACION,
} from './dto/notificacion-publico';
import { Notificacion } from './entities/notificacion.entity';
import { TipoNotificacion } from './enums/tipo-notificacion.enum';

@Injectable()
export class NotificacionService {
  constructor(
    @InjectRepository(Notificacion)
    private readonly notificacionRepo: Repository<Notificacion>,
    @InjectRepository(Usuario)
    private readonly usuarioRepo: Repository<Usuario>,
  ) {}

  async crear(dto: CrearNotificacionDto) {
    await this.assertUsuario(dto.idUsuario);

    const guardado = await this.notificacionRepo.save(
      this.notificacionRepo.create({
        tipo: dto.tipo,
        titulo: dto.titulo,
        fecha: dto.fecha,
        mensaje: dto.mensaje,
        idUsuario: dto.idUsuario,
      }),
    );
    const notificacion = await this.buscar(guardado.idNotificacion);
    return notificacionPublico(notificacion);
  }

  async listar(usuario: UsuarioAutenticado) {
    if (usuario.rol === NombreRol.ADMINISTRADOR) {
      return this.listarFiltrado({});
    }
    return this.listarFiltrado({ idUsuario: usuario.idUsuario });
  }

  async listarMiasEnGestion(
    usuario: UsuarioAutenticado,
    gestion: number,
    tipo?: TipoNotificacion,
  ) {
    if (tipo !== undefined && !Object.values(TipoNotificacion).includes(tipo)) {
      throw new BadRequestException('Tipo de notificación no válido');
    }
    const where: FindOptionsWhere<Notificacion> = {
      idUsuario: usuario.idUsuario,
    };
    if (tipo) {
      where.tipo = tipo;
    }
    const registros = await this.notificacionRepo.find({
      where,
      order: { fecha: 'DESC', idNotificacion: 'DESC' },
    });
    return registros
      .filter((item) => anioDeCadenaFecha(item.fecha) === gestion)
      .map((item) => notificacionMiaPublico(item));
  }

  async listarMias(usuario: UsuarioAutenticado, tipo?: TipoNotificacion) {
    if (tipo !== undefined && !Object.values(TipoNotificacion).includes(tipo)) {
      throw new BadRequestException('Tipo de notificación no válido');
    }
    const anioVigente = anioActualEnZonaLaPaz();
    const where: FindOptionsWhere<Notificacion> = {
      idUsuario: usuario.idUsuario,
    };
    if (tipo) {
      where.tipo = tipo;
    }
    const registros = await this.notificacionRepo.find({
      where,
      order: { fecha: 'DESC', idNotificacion: 'DESC' },
    });
    return registros
      .filter((item) => anioDeCadenaFecha(item.fecha) === anioVigente)
      .map((item) => notificacionMiaPublico(item));
  }

  async listarPorUsuario(idUsuario: number, usuario: UsuarioAutenticado) {
    this.assertPuedeConsultarUsuario(idUsuario, usuario);
    return this.listarFiltrado({ idUsuario });
  }

  async listarPorTipo(tipo: TipoNotificacion, usuario: UsuarioAutenticado) {
    if (!Object.values(TipoNotificacion).includes(tipo)) {
      throw new BadRequestException('Tipo de notificación no válido');
    }
    if (usuario.rol === NombreRol.ADMINISTRADOR) {
      return this.listarFiltrado({ tipo });
    }
    return this.listarFiltrado({ tipo, idUsuario: usuario.idUsuario });
  }

  async listarPorFecha(fecha: string, usuario: UsuarioAutenticado) {
    if (usuario.rol === NombreRol.ADMINISTRADOR) {
      return this.listarFiltrado({ fecha });
    }
    return this.listarFiltrado({ fecha, idUsuario: usuario.idUsuario });
  }

  async obtener(idNotificacion: number, usuario: UsuarioAutenticado) {
    const notificacion = await this.buscar(idNotificacion);
    this.assertPuedeConsultarUsuario(notificacion.idUsuario, usuario);
    return notificacionPublico(notificacion);
  }

  async actualizar(idNotificacion: number, dto: ActualizarNotificacionDto) {
    const notificacion = await this.notificacionRepo.findOne({
      where: { idNotificacion },
    });
    if (!notificacion) {
      throw new NotFoundException('Notificación no encontrada');
    }

    if (dto.tipo !== undefined) {
      notificacion.tipo = dto.tipo;
    }
    if (dto.titulo !== undefined) {
      notificacion.titulo = dto.titulo;
    }
    if (dto.fecha !== undefined) {
      notificacion.fecha = dto.fecha;
    }
    if (dto.mensaje !== undefined) {
      notificacion.mensaje = dto.mensaje;
    }

    await this.notificacionRepo.save(notificacion);
    return notificacionPublico(await this.buscar(idNotificacion));
  }

  async eliminar(idNotificacion: number, usuario: UsuarioAutenticado) {
    const notificacion = await this.buscar(idNotificacion);
    if (
      usuario.rol !== NombreRol.ADMINISTRADOR &&
      usuario.idUsuario !== notificacion.idUsuario
    ) {
      throw new ForbiddenException(
        'No puede eliminar notificaciones de otro usuario',
      );
    }
    await this.notificacionRepo.remove(notificacion);
    return { message: 'Notificación eliminada' };
  }

  private async listarFiltrado(where: FindOptionsWhere<Notificacion>) {
    const registros = await this.notificacionRepo.find({
      where,
      relations: RELACIONES_NOTIFICACION,
      order: { fecha: 'DESC', idNotificacion: 'DESC' },
    });
    return registros.map((item) => notificacionPublico(item));
  }

  private async buscar(idNotificacion: number): Promise<Notificacion> {
    const notificacion = await this.notificacionRepo.findOne({
      where: { idNotificacion },
      relations: RELACIONES_NOTIFICACION,
    });
    if (!notificacion) {
      throw new NotFoundException('Notificación no encontrada');
    }
    return notificacion;
  }

  private async assertUsuario(idUsuario: number): Promise<void> {
    const existe = await this.usuarioRepo.exist({ where: { idUsuario } });
    if (!existe) {
      throw new NotFoundException('Usuario no encontrado');
    }
  }

  private assertPuedeConsultarUsuario(
    idUsuario: number,
    usuario: UsuarioAutenticado,
  ): void {
    if (
      usuario.rol !== NombreRol.ADMINISTRADOR &&
      usuario.idUsuario !== idUsuario
    ) {
      throw new ForbiddenException(
        'No tiene permiso para consultar notificaciones de otro usuario',
      );
    }
  }
}
