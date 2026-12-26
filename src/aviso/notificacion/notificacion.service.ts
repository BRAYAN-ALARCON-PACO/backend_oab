import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, In, Repository, SelectQueryBuilder } from 'typeorm';
import { NombreRol } from '../../common/enums/nombre-rol.enum';
import type { UsuarioAutenticado } from '../../common/interfaces/usuario-autenticado.interface';
import {
  anioActualEnZonaLaPaz,
  fechaCadenaHoyEnZonaLaPaz,
} from '../../common/utils/fecha-la-paz.util';
import { Usuario } from '../../usuario/entities/usuario.entity';
import { CrearNotificacionInterna } from './dto/crear-notificacion-interna';
import { Notificacion } from './entities/notificacion.entity';
import { TipoNotificacion } from './enums/tipo-notificacion.enum';
import { NotificacionEnriquecimientoService } from './notificacion-enriquecimiento.service';

const LOTE_USUARIOS = 200;

type FiltroMias = {
  soloNoLeidas?: boolean;
  tipo?: TipoNotificacion;
  antesDeId?: number;
};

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
      where: { estado: true, rol: { nombre: nombreRol } },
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
    const guardadas = await this.crearParaVarios([idUsuario], datos, manager);
    return guardadas[0] ?? null;
  }

  private aplicarFiltroMias(
    qb: SelectQueryBuilder<Notificacion>,
    idUsuario: number,
    opts: FiltroMias,
  ): void {
    const gestion = anioActualEnZonaLaPaz();
    qb.where('n.id_usuario = :idUsuario', { idUsuario }).andWhere(
      `EXTRACT(YEAR FROM n.fecha) = :gestion`,
      { gestion },
    );
    if (opts.soloNoLeidas) {
      qb.andWhere('n.es_leida = false');
    }
    if (opts.tipo) {
      if (!Object.values(TipoNotificacion).includes(opts.tipo)) {
        throw new BadRequestException('Tipo de notificación no válido');
      }
      qb.andWhere('n.tipo = :tipo', { tipo: opts.tipo });
    }
    if (opts.antesDeId != null) {
      qb.andWhere('n.id_notificacion < :antesDeId', {
        antesDeId: opts.antesDeId,
      });
    }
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
    const fechaHoy = fechaCadenaHoyEnZonaLaPaz();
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
        where: { idUsuario: In(tramo), estado: true },
        select: { idUsuario: true },
      });
      if (activos.length === 0) {
        continue;
      }
      let destinos = activos.map((u) => u.idUsuario);
      if (datos.dedupePorDia && datos.idReferencia != null) {
        const existentes = await repo.find({
          where: {
            idUsuario: In(destinos),
            tipo: datos.tipo,
            idReferencia: datos.idReferencia,
            fecha: fechaHoy,
          },
          select: ['idUsuario'],
        });
        const yaNotificados = new Set(existentes.map((n) => n.idUsuario));
        destinos = destinos.filter((id) => !yaNotificados.has(id));
      }
      if (destinos.length === 0) {
        continue;
      }
      const filas = destinos.map((idUsuario) =>
        repo.create({
          tipo: datos.tipo,
          titulo: datos.titulo.slice(0, 150),
          mensaje: datos.mensaje,
          idReferencia: datos.idReferencia ?? null,
          idUsuario,
          esLeida: datos.esLeida ?? false,
          fecha: datos.fecha ?? fechaHoy,
        }),
      );
      guardadas.push(...(await repo.save(filas)));
    }
    return guardadas;
  }

  async listarMias(
    usuario: UsuarioAutenticado,
    opts: FiltroMias & { limit?: number },
  ) {
    const limit = Math.min(100, Math.max(1, opts.limit ?? 50));
    const qb = this.notificacionRepo.createQueryBuilder('n');
    this.aplicarFiltroMias(qb, usuario.idUsuario, opts);
    const items = await qb
      .orderBy('n.id_notificacion', 'DESC')
      .take(limit)
      .getMany();
    return this.enriquecimiento.enriquecer(items);
  }

  async contadorNoLeidas(usuario: UsuarioAutenticado) {
    const qb = this.notificacionRepo.createQueryBuilder('n');
    this.aplicarFiltroMias(qb, usuario.idUsuario, { soloNoLeidas: true });
    const noLeidas = await qb.getCount();
    return { noLeidas };
  }

  async leerTodas(usuario: UsuarioAutenticado) {
    const gestion = anioActualEnZonaLaPaz();
    const result = await this.notificacionRepo
      .createQueryBuilder()
      .update(Notificacion)
      .set({ esLeida: true })
      .where('id_usuario = :idUsuario', { idUsuario: usuario.idUsuario })
      .andWhere('es_leida = false')
      .andWhere('EXTRACT(YEAR FROM fecha) = :gestion', { gestion })
      .execute();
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
