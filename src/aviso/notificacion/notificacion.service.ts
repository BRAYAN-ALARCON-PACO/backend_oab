import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, In, Repository } from 'typeorm';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import type { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import { Usuario } from '../../usuario/entities/usuario.entity';
import { anioActualEnZonaLaPaz } from '../../common/utils/fecha-la-paz.util';
import { CrearNotificacionInterna } from './dto/crear-notificacion-interna';
import { Notificacion } from './entities/notificacion.entity';
import { TipoNotificacion } from './enums/tipo-notificacion.enum';
import { NotificacionEnriquecimientoService } from './notificacion-enriquecimiento.service';

const LOTE_USUARIOS = 200;

@Injectable()
export class NotificacionService {
  private readonly logger = new Logger(NotificacionService.name);

  constructor(
    @InjectRepository(Notificacion)
    private readonly notificacionRepo: Repository<Notificacion>,
    @InjectRepository(Usuario)
    private readonly usuarioRepo: Repository<Usuario>,
    private readonly enriquecimiento: NotificacionEnriquecimientoService,
  ) {}

  /** API interna v2: no lanza al caller. */
  async notificar(
    idsUsuario: number[],
    datos: CrearNotificacionInterna,
    manager?: EntityManager,
  ): Promise<void> {
    try {
      await this.crearParaVarios(idsUsuario, datos, manager);
    } catch (err) {
      this.logger.warn(
        `notificar(${datos.tipo}): ${err instanceof Error ? err.message : err}`,
      );
    }
  }

  async idsUsuariosActivosPorRol(nombreRol: NombreRol): Promise<number[]> {
    const filas = await this.usuarioRepo.find({
      where: { activo: true, rol: { nombre: nombreRol } },
      relations: ['rol'],
      select: { idUsuario: true },
    });
    return filas.map((u) => u.idUsuario);
  }

  async crear(
    idUsuario: number,
    datos: CrearNotificacionInterna,
    manager?: EntityManager,
  ) {
    const repo = manager
      ? manager.getRepository(Notificacion)
      : this.notificacionRepo;
    const usuarioRepo = manager
      ? manager.getRepository(Usuario)
      : this.usuarioRepo;
    const usuario = await usuarioRepo.findOne({
      where: { idUsuario },
      select: { idUsuario: true, activo: true },
    });
    if (!usuario || usuario.activo === false) {
      return null;
    }
    return repo.save(
      repo.create({
        tipo: datos.tipo,
        titulo: datos.titulo.slice(0, 150),
        mensaje: datos.mensaje,
        idReferencia: datos.idReferencia ?? null,
        idUsuario,
        esLeida: false,
      }),
    );
  }

  async crearParaVarios(
    idsUsuario: number[],
    datos: CrearNotificacionInterna,
    manager?: EntityManager,
  ) {
    const unicos = [...new Set(idsUsuario.filter((id) => id > 0))];
    if (unicos.length === 0) {
      return [];
    }
    const usuarioRepo = manager
      ? manager.getRepository(Usuario)
      : this.usuarioRepo;
    const repo = manager
      ? manager.getRepository(Notificacion)
      : this.notificacionRepo;
    const guardadas: Notificacion[] = [];
    for (let i = 0; i < unicos.length; i += LOTE_USUARIOS) {
      const tramo = unicos.slice(i, i + LOTE_USUARIOS);
      const activos = await usuarioRepo.find({
        where: { idUsuario: In(tramo), activo: true },
        select: { idUsuario: true },
      });
      if (activos.length === 0) {
        continue;
      }
      const filas = activos.map((u) =>
        repo.create({
          tipo: datos.tipo,
          titulo: datos.titulo.slice(0, 150),
          mensaje: datos.mensaje,
          idReferencia: datos.idReferencia ?? null,
          idUsuario: u.idUsuario,
          esLeida: false,
        }),
      );
      guardadas.push(...(await repo.save(filas)));
    }
    return guardadas;
  }

  async listarMias(
    usuario: UsuarioAutenticado,
    opts: {
      soloNoLeidas?: boolean;
      tipo?: TipoNotificacion;
      limit?: number;
    },
  ) {
    const gestion = anioActualEnZonaLaPaz();
    const limit = Math.min(100, Math.max(1, opts.limit ?? 50));
    const qb = this.notificacionRepo
      .createQueryBuilder('n')
      .where('n.id_usuario = :idUsuario', { idUsuario: usuario.idUsuario })
      .andWhere(`EXTRACT(YEAR FROM n.fecha) = :gestion`, { gestion })
      .orderBy('n.id_notificacion', 'DESC');
    if (opts.soloNoLeidas) {
      qb.andWhere('n.es_leida = false');
    }
    if (opts.tipo) {
      if (!Object.values(TipoNotificacion).includes(opts.tipo)) {
        throw new BadRequestException('Tipo de notificación no válido');
      }
      qb.andWhere('n.tipo = :tipo', { tipo: opts.tipo });
    }
    const items = await qb.take(limit).getMany();
    return this.enriquecimiento.enriquecer(items);
  }

  async contadorNoLeidas(usuario: UsuarioAutenticado) {
    const noLeidas = await this.notificacionRepo.count({
      where: { idUsuario: usuario.idUsuario, esLeida: false },
    });
    return { noLeidas };
  }

  async leerTodas(usuario: UsuarioAutenticado) {
    const result = await this.notificacionRepo.update(
      { idUsuario: usuario.idUsuario, esLeida: false },
      { esLeida: true },
    );
    return { actualizadas: result.affected ?? 0 };
  }

  async marcarLeida(id: number, usuario: UsuarioAutenticado) {
    const notificacion = await this.notificacionRepo.findOne({
      where: { idNotificacion: id, idUsuario: usuario.idUsuario },
    });
    if (!notificacion) {
      throw new NotFoundException('Notificación no encontrada');
    }
    if (!notificacion.esLeida) {
      notificacion.esLeida = true;
      await this.notificacionRepo.save(notificacion);
    }
    return { idNotificacion: notificacion.idNotificacion, esLeida: true };
  }

  async eliminar(idNotificacion: number) {
    const result = await this.notificacionRepo.delete({ idNotificacion });
    if (!result.affected) {
      throw new NotFoundException('Notificación no encontrada');
    }
    return { eliminada: true };
  }

  async listarMiasEnGestion(
    usuario: UsuarioAutenticado,
    _gestion: number,
    tipo?: TipoNotificacion,
  ) {
    return this.listarMias(usuario, { tipo, limit: 50 });
  }
}