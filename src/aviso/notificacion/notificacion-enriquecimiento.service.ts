import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Alerta } from '../../comunicacion/alerta/entities/alerta.entity';
import { Asistencia } from '../../comunicacion/asistencia/entities/asistencia.entity';
import { Citacion } from '../../comunicacion/citacion/entities/citacion.entity';
import { Inscripcion } from '../../inscripcion/entities/inscripcion.entity';
import { InformeVocacional } from '../../orientacion/informe_vocacional/entities/informe_vocacional.entity';
import { Notificacion } from './entities/notificacion.entity';
import { TipoNotificacion } from './enums/tipo-notificacion.enum';
import {
  notificacionMiaPublico,
  type NotificacionMiaPublico,
} from './dto/notificacion-mia-publico';

export type NotificacionMiaEnriquecida = NotificacionMiaPublico & {
  esLeida: boolean;
  idReferencia: number | null;
  idUsuarioEstudiante: number | null;
};

@Injectable()
export class NotificacionEnriquecimientoService {
  constructor(
    @InjectRepository(Alerta)
    private readonly alertaRepo: Repository<Alerta>,
    @InjectRepository(Citacion)
    private readonly citacionRepo: Repository<Citacion>,
    @InjectRepository(Inscripcion)
    private readonly inscripcionRepo: Repository<Inscripcion>,
    @InjectRepository(Asistencia)
    private readonly asistenciaRepo: Repository<Asistencia>,
    @InjectRepository(InformeVocacional)
    private readonly informeRepo: Repository<InformeVocacional>,
  ) {}

  async enriquecer(
    items: Notificacion[],
  ): Promise<NotificacionMiaEnriquecida[]> {
    const mapEstudiante = await this.mapaEstudiantePorReferencia(items);
    return items.map((n) => ({
      ...notificacionMiaPublico(n),
      esLeida: n.esLeida,
      idReferencia: n.idReferencia,
      idUsuarioEstudiante:
        n.idReferencia != null
          ? (mapEstudiante.get(`${n.tipo}:${n.idReferencia}`) ?? null)
          : null,
    }));
  }

  private async mapaEstudiantePorReferencia(
    items: Notificacion[],
  ): Promise<Map<string, number>> {
    const out = new Map<string, number>();
    const porTipo = new Map<TipoNotificacion, number[]>();
    for (const n of items) {
      if (n.idReferencia == null) continue;
      const ids = porTipo.get(n.tipo) ?? [];
      ids.push(n.idReferencia);
      porTipo.set(n.tipo, ids);
    }

    const alertaIds = porTipo.get(TipoNotificacion.ALERTA) ?? [];
    if (alertaIds.length) {
      const alertas = await this.alertaRepo.find({
        where: { idAlerta: In(alertaIds) },
        select: ['idAlerta', 'idInscripcion'],
      });
      const insIds = [...new Set(alertas.map((a) => a.idInscripcion))];
      const insMap = await this.estudiantesPorInscripcion(insIds);
      for (const a of alertas) {
        const est = insMap.get(a.idInscripcion);
        if (est != null) out.set(`ALERTA:${a.idAlerta}`, est);
      }
    }

    const citIds = porTipo.get(TipoNotificacion.CITACION) ?? [];
    if (citIds.length) {
      const citas = await this.citacionRepo.find({
        where: { idCitacion: In(citIds) },
        select: ['idCitacion', 'idInscripcion'],
      });
      const insIds = [...new Set(citas.map((c) => c.idInscripcion))];
      const insMap = await this.estudiantesPorInscripcion(insIds);
      for (const c of citas) {
        const est = insMap.get(c.idInscripcion);
        if (est != null) out.set(`CITACION:${c.idCitacion}`, est);
      }
    }

    const asisIds = porTipo.get(TipoNotificacion.ASISTENCIA) ?? [];
    if (asisIds.length) {
      const filas = await this.asistenciaRepo.find({
        where: { idAsistencia: In(asisIds) },
        select: ['idAsistencia', 'idUsuarioEstudiante'],
      });
      for (const f of filas) {
        out.set(`ASISTENCIA:${f.idAsistencia}`, f.idUsuarioEstudiante);
      }
    }

    const infIds = porTipo.get(TipoNotificacion.INFORME) ?? [];
    if (infIds.length) {
      const filas = await this.informeRepo.find({
        where: { idInforme: In(infIds) },
        select: ['idInforme', 'idUsuarioEstudiante'],
      });
      for (const f of filas) {
        out.set(`INFORME:${f.idInforme}`, f.idUsuarioEstudiante);
      }
    }

    const permIds = porTipo.get(TipoNotificacion.PERMISO) ?? [];
    if (permIds.length) {
      const asis = await this.asistenciaRepo.find({
        where: { idPermiso: In(permIds) },
        select: ['idPermiso', 'idUsuarioEstudiante'],
      });
      const porPermiso = new Map<number, number>();
      for (const a of asis) {
        if (a.idPermiso != null && !porPermiso.has(a.idPermiso)) {
          porPermiso.set(a.idPermiso, a.idUsuarioEstudiante);
        }
      }
      for (const [idP, idE] of porPermiso) {
        out.set(`PERMISO:${idP}`, idE);
      }
    }

    return out;
  }

  private async estudiantesPorInscripcion(
    idsInscripcion: number[],
  ): Promise<Map<number, number>> {
    const map = new Map<number, number>();
    if (!idsInscripcion.length) return map;
    const filas = await this.inscripcionRepo.find({
      where: { idInscripcion: In(idsInscripcion) },
      select: ['idInscripcion', 'idUsuarioEstudiante'],
    });
    for (const f of filas) {
      map.set(f.idInscripcion, f.idUsuarioEstudiante);
    }
    return map;
  }
}
