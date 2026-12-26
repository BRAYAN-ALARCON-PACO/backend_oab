import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, FindOptionsWhere, Repository } from 'typeorm';
import { AccionLog } from '../common/enums/accion-log.enum';
import { ListarLogActividadQueryDto } from './dto/log-actividad-query.dto';
import { LogActividad } from './entities/log-actividad.entity';

export interface RegistrarLogActividad {
  idUsuario: number;
  accion: AccionLog;
  detalle?: string | null;
  entidad?: string | null;
  idEntidad?: number | null;
}

@Injectable()
export class LogActividadService {
  private readonly logger = new Logger(LogActividadService.name);

  constructor(
    @InjectRepository(LogActividad)
    private readonly logRepo: Repository<LogActividad>,
  ) {}

  registrar(datos: RegistrarLogActividad): void {
    const log = this.logRepo.create({
      idUsuario: datos.idUsuario,
      accion: datos.accion,
      detalle: datos.detalle?.slice(0, 2000) ?? null,
      entidad: datos.entidad?.slice(0, 80) ?? null,
      idEntidad: datos.idEntidad ?? null,
    });
    void this.logRepo.save(log).catch((error: unknown) => {
      const msg = error instanceof Error ? error.message : String(error);
      this.logger.warn(
        `No se pudo registrar actividad (${datos.accion}): ${msg}`,
      );
    });
  }

  async listarPaginado(query: ListarLogActividadQueryDto) {
    const limit = query.limit ?? 25;
    const offset = query.offset ?? 0;
    const where: FindOptionsWhere<LogActividad> = {};
    if (query.accion) {
      where.accion = query.accion;
    }
    if (query.idUsuario) {
      where.idUsuario = query.idUsuario;
    }
    if (query.entidad) {
      where.entidad = query.entidad;
    }
    if (query.fechaDesde && query.fechaHasta) {
      where.fecha = Between(
        new Date(query.fechaDesde),
        new Date(query.fechaHasta),
      );
    }

    const [items, total] = await this.logRepo.findAndCount({
      where,
      order: { fecha: 'DESC', idLogActividad: 'DESC' },
      take: limit,
      skip: offset,
      relations: { usuario: true },
    });

    return {
      total,
      limit,
      offset,
      items: items.map((log) => ({
        idLogActividad: log.idLogActividad,
        accion: log.accion,
        detalle: log.detalle,
        entidad: log.entidad,
        idEntidad: log.idEntidad,
        fecha: log.fecha,
        idUsuario: log.idUsuario,
        usuario: log.usuario
          ? {
              username: log.usuario.username,
              nombre: log.usuario.nombre,
              paterno: log.usuario.paterno,
              materno: log.usuario.materno,
            }
          : null,
      })),
    };
  }
}
